import { Fragment, type ReactNode } from "react";

/**
 * Lightweight, safe Markdown renderer for Krishi Assistant replies.
 * Gemini answers commonly contain **bold**, `code`, *italic*, bullet and
 * numbered lists; rendering them as plain text looked broken in the bubble.
 * Works on React nodes (no dangerouslySetInnerHTML).
 */

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /(\*\*[^*\n]+\*\*|__[^_\n]+__|`[^`\n]+`|\*[^*\n]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let index = 0;

  while ((match = pattern.exec(text))) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    const key = `${keyPrefix}-inline-${index++}`;
    if (token.startsWith("**") || token.startsWith("__")) {
      nodes.push(
        <strong key={key} className="font-semibold text-ink">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("`")) {
      nodes.push(
        <code
          key={key}
          className="rounded bg-ink/[0.06] px-1 py-0.5 font-mono text-[0.85em]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else {
      nodes.push(
        <em key={key} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

const LIST_PATTERN = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;

export function MessageMarkdown({ text }: { text: string }) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let paragraph: string[] = [];
  let blockKey = 0;

  const flushParagraph = () => {
    if (!paragraph.length) return;
    const key = `p-${blockKey++}`;
    blocks.push(
      <p key={key}>
        {paragraph.map((line, i) => (
          <Fragment key={`${key}-l-${i}`}>
            {i > 0 && <br />}
            {renderInline(line, `${key}-l-${i}`)}
          </Fragment>
        ))}
      </p>
    );
    paragraph = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();

    if (!line.trim()) {
      flushParagraph();
      continue;
    }

    const heading = line.match(/^#{1,4}\s+(.*)$/);
    if (heading) {
      flushParagraph();
      blocks.push(
        <p key={`h-${blockKey++}`} className="font-semibold text-ink">
          {renderInline(heading[1], `h-${blockKey}`)}
        </p>
      );
      continue;
    }

    const listItem = line.match(LIST_PATTERN);
    if (listItem) {
      flushParagraph();
      const indent = listItem[1].replace(/\t/g, "  ").length;
      const marker = listItem[2];
      const content = listItem[3];
      const ordered = /\d/.test(marker);
      const key = `li-${blockKey++}`;
      blocks.push(
        <div
          key={key}
          className="flex gap-2"
          style={{ paddingLeft: indent >= 2 ? 16 : 0 }}
        >
          <span className="shrink-0 text-ink-soft">
            {ordered ? marker.replace(")", ".") : "•"}
          </span>
          <span className="min-w-0 flex-1">
            {renderInline(content, key)}
          </span>
        </div>
      );
      continue;
    }

    paragraph.push(line.trim());
  }
  flushParagraph();

  return <div className="space-y-2">{blocks}</div>;
}
