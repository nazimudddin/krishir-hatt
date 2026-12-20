"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  CalendarDays,
  MapPin,
  Sprout,
  Wheat,
} from "lucide-react";

import { CropImage } from "@/components/crop-image";
import {
  cardClass,
  cn,
  formatBDT,
  formatDate,
  formatQty,
  getCategoryMeta,
  type Batch,
} from "@/lib/client";

export function BatchCard({
  batch,
  index = 0,
}: {
  batch: Batch;
  index?: number;
}) {
  const meta = getCategoryMeta(batch.category);
  const soldOut = Number(batch.availableKg) <= 0;
  const progress = Number(batch.totalKg)
    ? Math.min(
        100,
        Math.max(
          0,
          Math.round(
            ((Number(batch.totalKg) - Number(batch.availableKg)) /
              Number(batch.totalKg)) *
              100
          )
        )
      )
    : 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.3) }}
      whileHover={{ y: -5 }}
      className={cn(
        cardClass,
        "group flex h-full flex-col overflow-hidden transition-shadow duration-300 hover:shadow-[0_28px_60px_-32px_rgba(16,36,26,0.5)]"
      )}
    >
      <div className="relative h-44 w-full shrink-0 overflow-hidden">
        <CropImage
          src={batch.image}
          alt={batch.title || batch.cropName}
          category={batch.category}
          className="transition duration-500 group-hover:scale-105"
        />
        <span className="absolute top-3 left-3 rounded-full border border-white/60 bg-white/90 px-2.5 py-1 text-[10px] font-bold tracking-wide text-brand-strong uppercase backdrop-blur">
          {meta.emoji} {batch.cropName || meta.label}
        </span>
        {soldOut ? (
          <span className="absolute top-3 right-3 rounded-full bg-ink/85 px-2.5 py-1 text-[10px] font-bold tracking-wide text-white uppercase">
            Sold Out
          </span>
        ) : (
          <span className="absolute top-3 right-3 rounded-full border border-white/30 bg-emerald-600/90 px-2.5 py-1 text-[10px] font-bold tracking-wide text-white uppercase backdrop-blur">
            Open
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold tracking-[0.1em] text-ink-soft uppercase">
          <span className="inline-flex items-center gap-1">
            <Sprout className="size-3.5 text-brand" />
            {meta.label}
          </span>
          <span className="inline-flex items-center gap-1 normal-case">
            <MapPin className="size-3.5 text-brand" />
            {batch.district || "Bangladesh"}
          </span>
        </div>

        <h3 className="mt-2 line-clamp-2 min-h-[3.25rem] text-lg leading-snug font-bold tracking-tight text-ink">
          {batch.title}
        </h3>
        <p className="mt-1.5 flex items-center gap-1.5 truncate text-sm text-ink-soft">
          <Wheat className="size-3.5 shrink-0 text-amber-600" />
          {batch.farmName || batch.operatorName || "Local farmer group"}
        </p>

        <div className="mt-3 flex items-center gap-1.5 text-xs text-ink-soft">
          <CalendarDays className="size-3.5 text-brand" />
          Harvest on {formatDate(batch.harvestDate)}
        </div>

        <div className="mt-4">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink/[0.07]">
            <div
              className={cn(
                "h-full rounded-full",
                soldOut
                  ? "bg-ink/30"
                  : progress > 75
                    ? "bg-gradient-to-r from-amber-400 to-orange-500"
                    : "bg-gradient-to-r from-emerald-500 to-brand"
              )}
              style={{ width: `${Math.max(progress, soldOut ? 100 : 4)}%` }}
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-ink-soft">
            <span>{formatQty(batch.availableKg)} available</span>
            <span>of {formatQty(batch.totalKg)}</span>
          </div>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-ink/10 pt-4">
          <div>
            <p className="text-xl font-bold tracking-tight text-ink">
              {formatBDT(batch.pricePerKg)}
              <span className="text-xs font-medium text-ink-soft"> /kg</span>
            </p>
            <p className="mt-0.5 text-[11px] text-ink-soft">
              Min order {batch.minOrderKg} kg
            </p>
          </div>
          <Link
            href={`/batches/${batch._id}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand/10 px-3.5 py-2 text-xs font-semibold text-brand-strong transition group-hover:bg-brand group-hover:text-white"
          >
            View Details
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
