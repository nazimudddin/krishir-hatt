import { Loader2 } from "lucide-react";

import { cn } from "@/lib/client";

export function PageLoader({
  label = "Loading fresh harvests...",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-h-[50vh] flex-col items-center justify-center gap-3 px-4 text-ink-soft",
        className
      )}
    >
      <Loader2 className="size-8 animate-spin text-brand" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "h-96 animate-pulse rounded-3xl border border-ink/10 bg-white/70",
        className
      )}
    />
  );
}
