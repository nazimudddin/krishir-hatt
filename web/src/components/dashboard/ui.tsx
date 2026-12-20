"use client";

import type { ReactNode } from "react";
import { Inbox, type LucideIcon } from "lucide-react";

import {
  BATCH_STATUS_STYLES,
  cardClass,
  cn,
  ORDER_STATUS_STYLES,
  PAYMENT_RECORD_STATUS_STYLES,
  PAYMENT_STATUS_STYLES,
  titleCase,
} from "@/lib/client";

type Tone = "brand" | "sky" | "amber" | "violet" | "emerald" | "red";

const TONE_STYLES: Record<Tone, { icon: string; ring: string }> = {
  brand: { icon: "bg-brand/10 text-brand-strong", ring: "from-emerald-50/80" },
  sky: { icon: "bg-sky-100 text-sky-700", ring: "from-sky-50/80" },
  amber: { icon: "bg-amber-100 text-amber-700", ring: "from-amber-50/80" },
  violet: { icon: "bg-violet-100 text-violet-700", ring: "from-violet-50/80" },
  emerald: { icon: "bg-emerald-100 text-emerald-700", ring: "from-emerald-50/80" },
  red: { icon: "bg-red-100 text-red-600", ring: "from-red-50/80" },
};

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "brand",
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon: LucideIcon;
  tone?: Tone;
}) {
  const styles = TONE_STYLES[tone];
  return (
    <div
      className={cn(
        cardClass,
        "relative overflow-hidden bg-gradient-to-br to-white p-5",
        styles.ring
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold tracking-[0.16em] text-ink-soft uppercase">
            {label}
          </p>
          <p className="mt-2 truncate text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {value}
          </p>
          {hint && <p className="mt-1.5 text-xs leading-5 text-ink-soft">{hint}</p>}
        </div>
        <span
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-2xl",
            styles.icon
          )}
        >
          <Icon className="size-5" />
        </span>
      </div>
    </div>
  );
}

export function StatusBadge({
  status,
  kind = "order",
  className,
}: {
  status: string;
  kind?: "order" | "payment" | "paymentRecord" | "batch";
  className?: string;
}) {
  const key = String(status || "").toLowerCase();
  let style =
    "border-slate-200 bg-slate-50 text-slate-600";
  let label = titleCase(status);

  if (kind === "order") {
    style = ORDER_STATUS_STYLES[key] || style;
  } else if (kind === "payment") {
    style = PAYMENT_STATUS_STYLES[key] || style;
    if (key === "refund_pending") label = "Refund Pending";
    else if (key === "unpaid") label = "Unpaid";
    else if (key === "paid") label = "Paid";
  } else if (kind === "paymentRecord") {
    style = PAYMENT_RECORD_STATUS_STYLES[String(status || "").toUpperCase()] || style;
    label = String(status || "").toUpperCase();
  } else if (kind === "batch") {
    style = BATCH_STATUS_STYLES[key] || style;
  }

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap",
        style,
        className
      )}
    >
      {label}
    </span>
  );
}

export function PageHeading({
  eyebrow,
  title,
  text,
  action,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && (
          <p className="text-[10px] font-semibold tracking-[0.2em] text-brand uppercase">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-1 text-2xl font-bold tracking-[-0.03em] text-ink sm:text-3xl">
          {title}
        </h1>
        {text && (
          <p className="mt-2 max-w-2xl text-sm leading-7 text-ink-soft">{text}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  text,
  action,
}: {
  icon?: LucideIcon;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-dashed border-ink/15 bg-white/70 px-6 py-14 text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand/10 text-brand">
        <Icon className="size-6" />
      </span>
      <h3 className="mt-4 text-lg font-bold text-ink">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-soft">{text}</p>
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-3xl border border-red-200 bg-red-50/70 px-6 py-10 text-center">
      <h3 className="text-base font-bold text-ink">Something went wrong</h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm leading-6 text-ink-soft">
        {message}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-full border border-ink/10 bg-white px-4 py-2 text-xs font-semibold text-ink transition hover:border-brand/30"
        >
          Try again
        </button>
      )}
    </div>
  );
}
