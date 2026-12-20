"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Banknote,
  Clock,
  Lock,
  Package,
  PlusCircle,
  ShieldAlert,
  Sprout,
  Wheat,
} from "lucide-react";
import { toast } from "sonner";

import { useDashboardUser } from "@/components/dashboard/dashboard-shell";
import {
  EmptyState,
  ErrorState,
  PageHeading,
  StatCard,
} from "@/components/dashboard/ui";
import {
  api,
  cardClass,
  cn,
  formatBDT,
  formatDate,
  formatQty,
  primaryButtonClass,
  secondaryButtonClass,
  type Batch,
  type OperatorStats,
} from "@/lib/client";

const INITIAL_STATS: OperatorStats = {
  totalBatches: 0,
  openBatches: 0,
  totalKgOffered: 0,
  availableKg: 0,
  totalKgSold: 0,
  paidOrders: 0,
  totalRevenue: 0,
  validPayments: 0,
};

export default function OperatorOverviewPage() {
  const user = useDashboardUser();
  const [stats, setStats] = useState<OperatorStats>(INITIAL_STATS);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [statsData, batchesData] = await Promise.all([
        api<OperatorStats>("/api/operator/stats"),
        api<Batch[]>("/api/batches/my"),
      ]);
      setStats({ ...INITIAL_STATS, ...(statsData || {}) });
      setBatches(Array.isArray(batchesData) ? batchesData.slice(0, 5) : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load operator dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const verified = Boolean(user.isVerified);

  return (
    <div>
      <PageHeading
        eyebrow="Operator dashboard"
        title={`Hello, ${user.farmName || user.name}`}
        text="Post upcoming harvest batches, track pre-orders and watch your revenue grow."
        action={
          verified ? (
            <Link
              href="/dashboard/operator/add-batch"
              className={cn(primaryButtonClass, "shrink-0")}
            >
              <PlusCircle className="size-4" /> Add Batch
            </Link>
          ) : (
            <button
              type="button"
              onClick={() =>
                toast.error("You can create batches after admin verification.")
              }
              className={cn(primaryButtonClass, "shrink-0")}
            >
              <Lock className="size-4" /> Add Batch
            </button>
          )
        }
      />

      {!verified && (
        <div className="mb-6 flex flex-col gap-4 rounded-3xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-amber-100 text-amber-700">
              <ShieldAlert className="size-5.5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-amber-900">
                Your account is waiting for admin verification
              </h2>
              <p className="mt-1 text-sm leading-6 text-amber-800">
                You can create batches after you are verified. You can still
                explore your dashboard and update your farm profile in the
                meantime.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/profile"
            className={cn(secondaryButtonClass, "shrink-0 border-amber-300 bg-white text-amber-900")}
          >
            Complete profile <ArrowUpRight className="size-4" />
          </Link>
        </div>
      )}

      {error && (
        <div className="mb-6">
          <ErrorState message={error} onRetry={() => void load()} />
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Batches"
          value={loading ? "—" : stats.totalBatches}
          hint={`${formatQty(stats.totalKgOffered)} offered in total`}
          icon={Package}
          tone="brand"
        />
        <StatCard
          label="Open Batches"
          value={loading ? "—" : stats.openBatches}
          hint="Currently accepting pre-orders"
          icon={Sprout}
          tone="sky"
        />
        <StatCard
          label="Total Kg Sold"
          value={loading ? "—" : formatQty(stats.totalKgSold)}
          hint={`${stats.paidOrders} paid order${stats.paidOrders === 1 ? "" : "s"}`}
          icon={Wheat}
          tone="amber"
        />
        <StatCard
          label="Total Revenue"
          value={loading ? "—" : formatBDT(stats.totalRevenue)}
          hint={`${stats.validPayments} valid payment${stats.validPayments === 1 ? "" : "s"}`}
          icon={Banknote}
          tone="emerald"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        {/* Recent batches */}
        <section className={cn(cardClass, "p-5 sm:p-6")}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-ink">
                Your Batches
              </h2>
              <p className="mt-0.5 text-xs text-ink-soft">
                Latest harvest batches you posted
              </p>
            </div>
            <Link
              href="/dashboard/operator/my-batches"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-strong hover:underline"
            >
              View all <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="h-16 animate-pulse rounded-2xl bg-ink/[0.05]" />
              ))}
            </div>
          ) : batches.length === 0 ? (
            <EmptyState
              icon={Sprout}
              title="No harvest batches yet"
              text={
                verified
                  ? "Create your first harvest batch so buyers can start pre-ordering."
                  : "Once the admin verifies your operator account, you can post your first harvest batch."
              }
              action={
                verified ? (
                  <Link
                    href="/dashboard/operator/add-batch"
                    className={primaryButtonClass}
                  >
                    <PlusCircle className="size-4" /> Add your first batch
                  </Link>
                ) : undefined
              }
            />
          ) : (
            <ul className="divide-y divide-ink/10">
              {batches.map((batch) => {
                const sold = Math.max(
                  0,
                  Number(batch.totalKg) - Number(batch.availableKg)
                );
                return (
                  <li
                    key={batch._id}
                    className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/dashboard/operator/my-batches/${batch._id}`}
                        className="line-clamp-1 text-sm font-semibold text-ink hover:text-brand-strong"
                      >
                        {batch.title}
                      </Link>
                      <p className="mt-1 text-xs text-ink-soft">
                        {batch.cropName} · Harvest {formatDate(batch.harvestDate)} ·{" "}
                        {formatQty(sold)} / {formatQty(batch.totalKg)} sold
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize",
                          batch.status === "open"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : batch.status === "cancelled"
                              ? "border-red-200 bg-red-50 text-red-600"
                              : "border-sky-200 bg-sky-50 text-sky-700"
                        )}
                      >
                        {batch.status}
                      </span>
                      <span className="text-sm font-bold text-ink">
                        {formatBDT(batch.pricePerKg)}/kg
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Side panel */}
        <section className="space-y-4">
          <div className={cn(cardClass, "p-5 sm:p-6")}>
            <h2 className="text-lg font-bold tracking-tight text-ink">
              Quick Actions
            </h2>
            <div className="mt-4 space-y-2.5">
              {verified ? (
                <Link
                  href="/dashboard/operator/add-batch"
                  className={cn(primaryButtonClass, "w-full")}
                >
                  <PlusCircle className="size-4" /> Add a harvest batch
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    toast.error("You can create batches after admin verification.")
                  }
                  className={cn(primaryButtonClass, "w-full")}
                >
                  <Lock className="size-4" /> Add a harvest batch
                </button>
              )}
              <Link
                href="/dashboard/operator/my-batches"
                className={cn(secondaryButtonClass, "w-full justify-start")}
              >
                <Package className="size-4 text-brand" /> Manage my batches
              </Link>
              <Link
                href="/dashboard/profile"
                className={cn(secondaryButtonClass, "w-full justify-start")}
              >
                <Clock className="size-4 text-brand" /> Update farm profile
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-brand/15 bg-[linear-gradient(135deg,rgba(220,252,231,0.7),rgba(254,243,199,0.55))] p-5 sm:p-6">
            <p className="text-[10px] font-semibold tracking-[0.18em] text-brand-strong/80 uppercase">
              Stock still available
            </p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-ink">
              {loading ? "—" : formatQty(stats.availableKg)}
            </p>
            <p className="mt-1 text-xs leading-6 text-ink-soft">
              Across all your batches. Stock only decreases after a validated
              SSLCommerz payment — atomically, so a batch can never oversell.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
