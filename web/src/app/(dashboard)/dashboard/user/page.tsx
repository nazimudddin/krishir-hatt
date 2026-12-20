"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ClipboardList,
  Package,
  ShoppingBasket,
  Sparkles,
  WalletCards,
} from "lucide-react";

import { useDashboardUser } from "@/components/dashboard/dashboard-shell";
import {
  EmptyState,
  ErrorState,
  PageHeading,
  StatCard,
  StatusBadge,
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
  type Order,
  type UserStats,
} from "@/lib/client";

const INITIAL_STATS: UserStats = {
  totalOrders: 0,
  activeOrders: 0,
  totalKgPurchased: 0,
  totalSpent: 0,
};

export default function UserOverviewPage() {
  const user = useDashboardUser();
  const [stats, setStats] = useState<UserStats>(INITIAL_STATS);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [statsData, ordersData] = await Promise.all([
        api<UserStats>("/api/orders/my/stats"),
        api<Order[]>("/api/orders/my"),
      ]);
      setStats({ ...INITIAL_STATS, ...(statsData || {}) });
      setRecentOrders((ordersData || []).slice(0, 4));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div>
      <PageHeading
        eyebrow="Buyer dashboard"
        title={`Welcome back, ${user.name.split(" ")[0] || "buyer"}!`}
        text="Track your harvest pre-orders, payments and the fresh produce on its way to you."
        action={
          <Link href="/batches" className={cn(primaryButtonClass, "shrink-0")}>
            <ShoppingBasket className="size-4" /> Browse Batches
          </Link>
        }
      />

      {error && (
        <div className="mb-6">
          <ErrorState message={error} onRetry={() => void load()} />
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Orders"
          value={loading ? "—" : stats.totalOrders}
          hint="All pre-orders you have placed"
          icon={ClipboardList}
          tone="brand"
        />
        <StatCard
          label="Active Orders"
          value={loading ? "—" : stats.activeOrders}
          hint="Confirmed or dispatched"
          icon={Package}
          tone="sky"
        />
        <StatCard
          label="Total Kg Purchased"
          value={loading ? "—" : formatQty(stats.totalKgPurchased)}
          hint="Paid and active or delivered"
          icon={ShoppingBasket}
          tone="amber"
        />
        <StatCard
          label="Total Spent"
          value={loading ? "—" : formatBDT(stats.totalSpent)}
          hint="Sum of validated payments"
          icon={WalletCards}
          tone="emerald"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        {/* Recent orders */}
        <section className={cn(cardClass, "p-5 sm:p-6")}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-ink">
                Recent Orders
              </h2>
              <p className="mt-0.5 text-xs text-ink-soft">
                Your latest harvest pre-orders
              </p>
            </div>
            <Link
              href="/dashboard/user/orders"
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
          ) : recentOrders.length === 0 ? (
            <EmptyState
              icon={ShoppingBasket}
              title="No pre-orders yet"
              text="Browse open harvest batches and reserve your first fresh harvest straight from the farm."
              action={
                <Link href="/batches" className={primaryButtonClass}>
                  Browse Harvest Batches
                </Link>
              }
            />
          ) : (
            <ul className="divide-y divide-ink/10">
              {recentOrders.map((order) => (
                <li
                  key={order._id}
                  className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/batches/${order.batchId}`}
                      className="line-clamp-1 text-sm font-semibold text-ink hover:text-brand-strong"
                    >
                      {order.batchTitle}
                    </Link>
                    <p className="mt-1 text-xs text-ink-soft">
                      {formatQty(order.quantityKg)} · {order.farmName || "Farm"} · Harvest{" "}
                      {formatDate(order.harvestDate)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
                    <StatusBadge status={order.status} kind="order" />
                    <StatusBadge status={order.paymentStatus} kind="payment" />
                    <span className="text-sm font-bold text-ink">
                      {formatBDT(order.totalAmount)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Quick links */}
        <section className="space-y-4">
          <div className={cn(cardClass, "p-5 sm:p-6")}>
            <h2 className="text-lg font-bold tracking-tight text-ink">
              Quick Actions
            </h2>
            <div className="mt-4 space-y-2.5">
              <Link
                href="/batches"
                className={cn(secondaryButtonClass, "w-full justify-start")}
              >
                <ShoppingBasket className="size-4 text-brand" /> Browse harvests
              </Link>
              <Link
                href="/dashboard/user/orders"
                className={cn(secondaryButtonClass, "w-full justify-start")}
              >
                <ClipboardList className="size-4 text-brand" /> View my orders
              </Link>
              <Link
                href="/dashboard/user/payments"
                className={cn(secondaryButtonClass, "w-full justify-start")}
              >
                <WalletCards className="size-4 text-brand" /> Payment history
              </Link>
              <Link
                href="/ai"
                className={cn(secondaryButtonClass, "w-full justify-start")}
              >
                <Sparkles className="size-4 text-brand" /> Ask Krishi Assistant
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-brand/15 bg-[linear-gradient(135deg,rgba(220,252,231,0.7),rgba(254,243,199,0.55))] p-5 sm:p-6">
            <p className="text-[10px] font-semibold tracking-[0.18em] text-brand-strong/80 uppercase">
              How pre-orders work
            </p>
            <p className="mt-2 text-sm leading-7 text-ink">
              Your kilograms are reserved only after SSLCommerz validates your
              payment. Then your order follows the batch:{" "}
              <strong>confirmed → dispatched → delivered</strong>.
            </p>
            <Link
              href="/about"
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-strong hover:underline"
            >
              Learn how KrishiHaat works <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
