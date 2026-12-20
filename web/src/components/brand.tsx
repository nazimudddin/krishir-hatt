import { Wheat } from "lucide-react";

import { cn } from "@/lib/client";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative grid size-10 shrink-0 place-items-center rounded-[14px] bg-[linear-gradient(145deg,#22c55e_0%,#15803d_48%,#14532d_100%)] text-white shadow-[0_10px_24px_-12px_rgba(20,83,45,0.95)] ring-1 ring-white/25",
        className
      )}
    >
      <Wheat className="size-[1.2rem]" strokeWidth={2} aria-hidden="true" />
      <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full bg-sun ring-2 ring-[#f8f6ef]" />
    </span>
  );
}

export function BrandLogo({
  className,
  markClassName,
  light = false,
}: {
  className?: string;
  markClassName?: string;
  light?: boolean;
}) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <BrandMark className={markClassName} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "text-[1.0625rem] font-bold tracking-[-0.025em]",
            light ? "text-white" : "text-ink"
          )}
        >
          KrishiHaat
        </span>
        <span
          className={cn(
            "mt-1 text-[0.54rem] font-semibold tracking-[0.3em] uppercase",
            light ? "text-emerald-200/80" : "text-ink-soft"
          )}
        >
          Harvest pre-orders
        </span>
      </span>
    </span>
  );
}
