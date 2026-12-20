"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  Package,
  Sprout,
} from "lucide-react";

import { CropImage } from "@/components/crop-image";
import {
  EmptyState,
  ErrorState,
  PageHeading,
  StatusBadge,
} from "@/components/dashboard/ui";
import {
  api,
  cardClass,
  cn,
  formatBDT,
  formatDate,
  formatQty,
  type Batch,
  type BatchStatus,
} from "@/lib/client";

const STATUS_FILTERS: Array<{ value: "all" | BatchStatus; label: string }> = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const soldKgOf = (batch: Batch) =>
  Math.max(0, Number(batch.totalKg || 0) - Number(batch.availableKg || 0));

export default function AdminBatchesPage() {
  const [statusFilter, setStatusFilter] = useState<"all" | BatchStatus>("all");
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const query = statusFilter === "all" ? "" : `?status=${statusFilter}`;
      const data = await api<Batch[]>(`/api/admin/batches${query}`);
      setBatches(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load batches.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div>
      <PageHeading
        eyebrow="Admin dashboard"
        title="All Batches"
        text="Read-only view of every harvest batch posted by operators, with capacity and lifecycle status."
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        {STATUS_FILTERS.map((item) => {
          const active = statusFilter === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => setStatusFilter(item.value)}
              className={cn(
                "rounded-full border px-4 py-2 text-xs font-semibold transition",
                active
                  ? "border-transparent bg-[linear-gradient(120deg,#15803d,#14532d)] text-white shadow-[0_12px_24px_-14px_rgba(20,83,45,0.9)]"
                  : "border-ink/10 bg-white/70 text-ink-soft hover:border-brand/30 hover:text-ink"
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className={cn(cardClass, "space-y-3 p-5")}>
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-16 animate-pulse rounded-2xl bg-ink/[0.05]"
            />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : batches.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No batches found"
          text={
            statusFilter === "all"
              ? "When verified operators post harvest batches, they will appear here."
              : `There are no batches with the "${statusFilter}" status right now.`
          }
        />
      ) : (
        <>
          <p className="mb-4 text-xs text-ink-soft">
            {batches.length} batch{batches.length === 1 ? "" : "es"} shown
          </p>

          {/* Desktop table */}
          <div className={cn(cardClass, "hidden overflow-hidden xl:block")}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead className="border-b border-ink/10 bg-white/60 text-[10px] font-semibold tracking-[0.14em] text-ink-soft uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Batch</th>
                    <th className="px-4 py-3.5">Operator</th>
                    <th className="px-4 py-3.5">Crop</th>
                    <th className="px-4 py-3.5">Harvest Date</th>
                    <th className="px-4 py-3.5">Sold / Total</th>
                    <th className="px-4 py-3.5">Price</th>
                    <th className="px-5 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {batches.map((batch) => {
                    const sold = soldKgOf(batch);
                    const percent = Number(batch.totalKg)
                      ? Math.min(
                          100,
                          Math.round((sold / Number(batch.totalKg)) * 100)
                        )
                      : 0;
                    return (
                      <tr
                        key={batch._id}
                        className="align-middle transition hover:bg-brand/[0.025]"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="h-12 w-16 shrink-0 overflow-hidden rounded-xl">
                              <CropImage
                                src={batch.image}
                                alt={batch.title}
                                category={batch.category}
                              />
                            </div>
                            <div className="min-w-0">
                              <Link
                                href={`/batches/${batch._id}`}
                                className="line-clamp-2 max-w-64 font-semibold text-ink hover:text-brand-strong"
                              >
                                {batch.title}
                              </Link>
                              <p className="mt-0.5 text-[11px] text-ink-soft">
                                {batch.district} · Min {batch.minOrderKg} kg
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                          <p className="font-semibold text-ink">
                            {batch.farmName || batch.operatorName || "—"}
                          </p>
                          <p className="mt-0.5 break-all text-ink-soft">
                            {batch.operatorEmail}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-ink-soft">
                          <p className="font-semibold text-ink">
                            {batch.cropName}
                          </p>
                          <p className="mt-0.5">{batch.category}</p>
                        </td>
                        <td className="px-4 py-3.5 text-xs whitespace-nowrap text-ink-soft">
                          {formatDate(batch.harvestDate)}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="text-xs font-semibold whitespace-nowrap text-ink">
                            {formatQty(sold)}{" "}
                            <span className="font-normal text-ink-soft">
                              / {formatQty(batch.totalKg)}
                            </span>
                          </p>
                          <div className="mt-1.5 h-1.5 w-24 overflow-hidden rounded-full bg-ink/[0.07]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-brand"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-bold whitespace-nowrap text-ink">
                          {formatBDT(batch.pricePerKg)}/kg
                        </td>
                        <td className="px-5 py-3.5">
                          <StatusBadge status={batch.status} kind="batch" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile / tablet cards */}
          <div className="grid gap-4 md:grid-cols-2 xl:hidden">
            {batches.map((batch) => {
              const sold = soldKgOf(batch);
              const percent = Number(batch.totalKg)
                ? Math.min(
                    100,
                    Math.round((sold / Number(batch.totalKg)) * 100)
                  )
                : 0;
              return (
                <div key={batch._id} className={cn(cardClass, "overflow-hidden")}>
                  <div className="flex gap-3.5 p-4">
                    <div className="h-24 w-28 shrink-0 overflow-hidden rounded-2xl">
                      <CropImage
                        src={batch.image}
                        alt={batch.title}
                        category={batch.category}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/batches/${batch._id}`}
                          className="line-clamp-2 text-sm font-bold text-ink hover:text-brand-strong"
                        >
                          {batch.title}
                        </Link>
                        <StatusBadge status={batch.status} kind="batch" />
                      </div>
                      <p className="mt-1 text-xs text-ink-soft">
                        {batch.cropName} · {batch.district}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-ink-soft">
                        <CalendarDays className="size-3" />
                        Harvest {formatDate(batch.harvestDate)}
                      </p>
                      <p className="mt-1 text-xs font-bold text-ink">
                        {formatBDT(batch.pricePerKg)}/kg
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-ink/10 bg-white/50 px-4 py-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-ink-soft">Sold / Total</span>
                      <span className="font-semibold text-ink">
                        {formatQty(sold)} / {formatQty(batch.totalKg)}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-ink/[0.07]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-brand"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-ink/10 px-4 py-3">
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 truncate text-xs font-semibold text-ink">
                        <Sprout className="size-3.5 shrink-0 text-brand" />
                        {batch.farmName || batch.operatorName || "—"}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-ink-soft">
                        {batch.operatorEmail}
                      </p>
                    </div>
                    <Link
                      href={`/batches/${batch._id}`}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-ink/10 bg-white px-3 py-1.5 text-[11px] font-semibold text-ink"
                    >
                      View <ArrowUpRight className="size-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
