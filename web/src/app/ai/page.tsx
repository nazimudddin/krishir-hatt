"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bot,
  Loader2,
  MessageCircle,
  Send,
  Sparkles,
  Sprout,
  UserRound,
  Wheat,
} from "lucide-react";
import { toast } from "sonner";

import { MessageMarkdown } from "@/components/ai/message-markdown";
import { SiteShell } from "@/components/site/site-shell";
import { authClient } from "@/lib/auth-client";
import {
  api,
  cardClass,
  cn,
  dashboardPathForRole,
  getInitials,
  inputClass,
  normalizeRole,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/lib/client";

interface ChatMessage {
  role: "user" | "model";
  text: string;
  error?: boolean;
}

const SUGGESTIONS = [
  "I need 10 kg of good mango in Dhaka this month. What do you recommend?",
  "Which open batches have the soonest harvest date?",
  "Show me honey or aromatic rice available right now.",
  "What is the cheapest fresh harvest per kg on KrishiHaat?",
];

const WELCOME_MESSAGE: ChatMessage = {
  role: "model",
  text: "Assalamu alaikum! I'm Krishi Assistant. I can see every open harvest batch on KrishiHaat right now — tell me what crop, quantity, district or budget you have in mind and I'll recommend the best pre-order.",
};

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1">
      {[0, 1, 2].map((dot) => (
        <span
          key={dot}
          className="size-1.5 animate-bounce rounded-full bg-brand/70"
          style={{ animationDelay: `${dot * 0.15}s` }}
        />
      ))}
    </span>
  );
}

export default function AiAssistantPage() {
  const { data: session, isPending } = authClient.useSession();
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const rawUser = session?.user;
  const role = rawUser ? normalizeRole(rawUser.role) : null;

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, sending]);

  const sendMessage = async (text: string) => {
    const message = text.trim();
    if (!message || sending) return;

    const history = messages
      .filter((item) => !item.error)
      .slice(-6)
      .map((item) => ({ role: item.role, text: item.text }));

    setMessages((current) => [...current, { role: "user", text: message }]);
    setInput("");
    setError("");
    setSending(true);

    try {
      const data = await api<{ reply: string; batchesConsidered: number }>(
        "/api/ai/chat",
        {
          method: "POST",
          body: JSON.stringify({ message, history }),
        }
      );
      setMessages((current) => [
        ...current,
        {
          role: "model",
          text:
            data?.reply ||
            "Sorry, I could not generate a reply. Please try again.",
        },
      ]);
    } catch (err) {
      const friendly =
        err instanceof Error
          ? err.message
          : "The AI assistant is unavailable right now. Please try again.";
      setError(friendly);
      setMessages((current) => [
        ...current,
        {
          role: "model",
          text: friendly,
          error: true,
        },
      ]);
      toast.error(friendly);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendMessage(input);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage(input);
    }
  };

  return (
    <SiteShell>
      <section className="relative overflow-hidden border-b border-ink/10 bg-white/50">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-32 right-[-8%] size-96 rounded-full bg-[radial-gradient(circle,rgba(34,197,94,0.18),transparent_66%)] blur-2xl" />
          <div className="absolute -bottom-32 left-[-8%] size-80 rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.14),transparent_66%)] blur-2xl" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand/15 bg-brand/5 px-3 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-brand uppercase">
            <Sparkles className="size-3.5" /> AI Harvest Assistant
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
            Ask Krishi Assistant what to pre-order
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-ink-soft sm:text-base">
            Powered by Google Gemini on our server, Krishi Assistant reads the
            live open harvest batches — crop, district, harvest date, price per
            kg and remaining stock — so its recommendations are about what you
            can actually order on KrishiHaat today.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        {isPending ? (
          <div className={cn(cardClass, "flex items-center justify-center gap-3 p-12 text-sm text-ink-soft")}>
            <Loader2 className="size-5 animate-spin text-brand" />
            Checking your account...
          </div>
        ) : !rawUser ? (
          <div className={cn(cardClass, "overflow-hidden")}>
            <div className="grid gap-8 p-7 sm:p-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
              <div>
                <span className="grid size-14 place-items-center rounded-2xl bg-[linear-gradient(145deg,#22c55e,#14532d)] text-white shadow-[0_16px_32px_-16px_rgba(20,83,45,0.9)]">
                  <Bot className="size-7" />
                </span>
                <h2 className="mt-5 text-2xl font-bold tracking-tight text-ink">
                  Sign in as a buyer to chat with the Harvest Assistant
                </h2>
                <p className="mt-3 text-sm leading-7 text-ink-soft">
                  The assistant recommends from live batches and needs a buyer
                  account to keep conversations secure. Operators can use the AI
                  description writer inside the Add Batch page.
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/login?next=%2Fai"
                    className={primaryButtonClass}
                  >
                    Login to chat <ArrowUpRight className="size-4" />
                  </Link>
                  <Link href="/register?role=user" className={secondaryButtonClass}>
                    Register as a buyer
                  </Link>
                </div>
              </div>
              <div className="rounded-3xl border border-ink/10 bg-[linear-gradient(135deg,rgba(220,252,231,0.6),rgba(254,243,199,0.5))] p-5">
                <p className="text-[10px] font-semibold tracking-[0.16em] text-ink-soft uppercase">
                  Example questions
                </p>
                <ul className="mt-3 space-y-2.5 text-sm leading-6 text-ink">
                  {SUGGESTIONS.slice(0, 3).map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <MessageCircle className="mt-1 size-4 shrink-0 text-brand" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ) : role !== "user" ? (
          <div className={cn(cardClass, "p-7 text-center sm:p-10")}>
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-amber-100 text-amber-700">
              <Wheat className="size-7" />
            </span>
            <h2 className="mt-4 text-xl font-bold text-ink">
              The Harvest Assistant chat is a buyer feature
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-7 text-ink-soft">
              You are signed in as{" "}
              <span className="font-semibold capitalize">{role}</span>. As an
              operator, you can use the AI batch description writer on the Add
              Batch page to craft attractive descriptions for your harvests.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              {role === "operator" && (
                <Link
                  href="/dashboard/operator/add-batch"
                  className={primaryButtonClass}
                >
                  <Sparkles className="size-4" /> Open Add Batch
                </Link>
              )}
              <Link
                href={dashboardPathForRole(role)}
                className={secondaryButtonClass}
              >
                Go to dashboard
              </Link>
            </div>
          </div>
        ) : (
          <div className={cn(cardClass, "flex h-[min(74vh,760px)] flex-col overflow-hidden")}>
            {/* Chat header */}
            <div className="flex items-center justify-between gap-3 border-b border-ink/10 bg-[linear-gradient(120deg,rgba(220,252,231,0.7),rgba(254,243,199,0.5))] px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="relative grid size-11 place-items-center rounded-2xl bg-[linear-gradient(145deg,#22c55e,#14532d)] text-white shadow-[0_12px_24px_-14px_rgba(20,83,45,0.9)]">
                  <Bot className="size-5.5" />
                  <span className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full bg-emerald-400 ring-2 ring-white" />
                </span>
                <div>
                  <p className="text-sm font-bold text-ink">Krishi Assistant</p>
                  <p className="text-[11px] text-ink-soft">
                    Live harvest data · Google Gemini
                  </p>
                </div>
              </div>
              <span className="hidden rounded-full border border-brand/15 bg-white/70 px-3 py-1 text-[11px] font-medium text-brand-strong sm:inline-flex">
                Buyer chat
              </span>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 space-y-4 overflow-y-auto bg-[radial-gradient(circle_at_top_left,rgba(220,252,231,0.35),transparent_55%)] px-4 py-5 sm:px-6"
            >
              {messages.map((message, index) => {
                const isUser = message.role === "user";
                return (
                  <div
                    key={`${index}-${message.role}`}
                    className={cn(
                      "flex items-start gap-2.5",
                      isUser ? "flex-row-reverse" : "flex-row"
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-8 shrink-0 place-items-center rounded-full text-[10px] font-bold",
                        isUser
                          ? "bg-[linear-gradient(145deg,#22c55e,#14532d)] text-white"
                          : message.error
                            ? "bg-red-100 text-red-600"
                            : "bg-amber-100 text-amber-700"
                      )}
                    >
                      {isUser ? (
                        getInitials(rawUser.name)
                      ) : (
                        <Bot className="size-4" />
                      )}
                    </span>
                    <div
                      className={cn(
                        "max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-7 shadow-sm sm:max-w-[74%]",
                        isUser || message.error ? "whitespace-pre-wrap" : "",
                        isUser
                          ? "rounded-tr-md bg-[linear-gradient(120deg,#16a34a,#14532d)] text-white"
                          : message.error
                            ? "rounded-tl-md border border-red-200 bg-red-50 text-red-700"
                            : "rounded-tl-md border border-ink/10 bg-white text-ink"
                      )}
                    >
                      {isUser || message.error ? (
                        message.text
                      ) : (
                        <MessageMarkdown text={message.text} />
                      )}
                    </div>
                  </div>
                );
              })}

              {sending && (
                <div className="flex items-start gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-700">
                    <Bot className="size-4" />
                  </span>
                  <div className="rounded-2xl rounded-tl-md border border-ink/10 bg-white px-4 py-3.5 shadow-sm">
                    <TypingDots />
                    <span className="ml-2 text-xs text-ink-soft">
                      Krishi Assistant is thinking...
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Error banner */}
            {error && (
              <div className="mx-4 mb-2 flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-6 text-amber-800 sm:mx-6">
                <span>{error}</span>
                <button
                  type="button"
                  onClick={() => setError("")}
                  className="shrink-0 font-semibold underline"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Suggestions */}
            {messages.length <= 1 && (
              <div className="flex flex-wrap gap-2 border-t border-ink/10 px-4 py-3 sm:px-6">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    disabled={sending}
                    onClick={() => void sendMessage(suggestion)}
                    className="rounded-full border border-brand/15 bg-brand/5 px-3 py-1.5 text-left text-[11px] font-medium text-brand-strong transition hover:bg-brand/10 disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="flex items-end gap-2 border-t border-ink/10 bg-white/70 px-4 py-3.5 sm:px-6"
            >
              <label htmlFor="ai-message" className="sr-only">
                Message Krishi Assistant
              </label>
              <textarea
                id="ai-message"
                rows={1}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                disabled={sending}
                placeholder="Ask about open harvests, quantities, districts or prices..."
                className={cn(inputClass, "max-h-32 min-h-[2.9rem] resize-none py-3")}
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className={cn(primaryButtonClass, "h-[2.9rem] shrink-0 px-4")}
                aria-label="Send message"
              >
                {sending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Send className="size-4" />
                )}
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          </div>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            {
              icon: Sparkles,
              title: "Live batch context",
              text: "Recommendations are built from open batches in MongoDB, never invented.",
            },
            {
              icon: Sprout,
              title: "Practical answers",
              text: "Ask about quantity, budget, district, harvest timing, storage or recipes.",
            },
            {
              icon: UserRound,
              title: "Server-side key",
              text: "The Gemini API key stays on the Express server — the browser never sees it.",
            },
          ].map((item) => (
            <div key={item.title} className={cn(cardClass, "p-5")}>
              <span className="grid size-10 place-items-center rounded-xl bg-brand/10 text-brand-strong">
                <item.icon className="size-4.5" />
              </span>
              <p className="mt-3 text-sm font-bold text-ink">{item.title}</p>
              <p className="mt-1 text-xs leading-6 text-ink-soft">{item.text}</p>
            </div>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
