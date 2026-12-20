"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Banknote,
  BarChart3,
  Clock,
  Package,
  ShieldAlert,
  Sprout,
  Users,
  Wheat,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useDashboardUser } from "@/components/dashboard/dashboard-shell";
import {
  ErrorState,
  PageHeading,
  StatCard,
} from "@/components/dashboard/ui";
import {
  api,
  cardClass,
  cn,
  formatBDT,
  formatNumber,
  secondaryButtonClass,
  type AdminStats,
} from "@/lib/client";

const INITIAL_STATS: AdminStats = {
  totalUsers: 0,
  totalAccounts: 0,
  totalOperators: 0,
  pendingOperators: 0,
  totalBatches: 0,
  openBatches: 0,
  totalRevenue: 0,
  validPayments: 0,
  revenueByCategory: [],
};

const BAR_COLORS = [
  "#15803d",
  "#16a34a",
  "#0ea5e9",
  "#f59e0b",
  "#8b5cf6",
  "#ef4444",
  "#14b8a6",
  "#f97316",
];

export default function AdminOverviewPage() {
  const user = useDashboardUser();
  const [stats, setStats] = useState<AdminStats>(INITIAL_STATS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api<AdminStats>("/api/admin/stats");
      setStats({ ...INITIAL_STATS, ...(data || {}) });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load admin analytics."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const chartData = (stats.revenueByCategory || []).map((item) => ({
    category: item.category,
    revenue: Number(item.revenue || 0),
    payments: Number(item.payments || 0),
  }));

  return (
    <div>
      <PageHeading
        eyebrow="Admin dashboard"
        title={`Welcome back, ${user.name.split(" ")[0] || "Admin"}`}
        text="Platform-wide analytics built with MongoDB aggregation pipelines — users, operators, batches and validated SSLCommerz revenue."
        action={
          <Link
            href="/dashboard/admin/users"
            className={cn(secondaryButtonClass, "shrink-0")}
          >
            <Users className="size-4" /> Manage users
          </Link>
        }
      />

      {stats.pendingOperators > 0 && !loading && (
        <div className="mb-6 flex flex-col gap-4 rounded-3xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-amber-100 text-amber-700">
              <ShieldAlert className="size-5.5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-amber-900">
                {stats.pendingOperators} operator
                {stats.pendingOperators === 1 ? " is" : "s are"} waiting for
                verification
              </h2>
              <p className="mt-1 text-sm leading-6 text-amber-800">
                Verified operators can post harvest batches. Review pending
                farmer groups and verify them from Manage Users.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/admin/users?role=operator"
            className={cn(
              secondaryButtonClass,
              "shrink-0 border-amber-300 bg-white text-amber-900"
            )}
          >
            Review operators <ArrowUpRight className="size-4" />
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
          label="Total Users"
          value={loading ? "—" : formatNumber(stats.totalUsers)}
          hint={`${stats.totalAccounts} total accounts on KrishiHaat`}
          icon={Users}
          tone="brand"
        />
        <StatCard
          label="Total Operators"
          value={loading ? "—" : formatNumber(stats.totalOperators)}
          hint={
            stats.pendingOperators > 0
              ? `${stats.pendingOperators} waiting for verification`
              : "All operators verified"
          }
          icon={Sprout}
          tone="amber"
        />
        <StatCard
          label="Total Batches"
          value={loading ? "—" : formatNumber(stats.totalBatches)}
          hint={`${stats.openBatches} currently open for pre-order`}
          icon={Package}
          tone="sky"
        />
        <StatCard
          label="Total Revenue"
          value={loading ? "—" : formatBDT(stats.totalRevenue)}
          hint={`${stats.validPayments} valid payment${stats.validPayments === 1 ? "" : "s"}`}
          icon={Banknote}
          tone="emerald"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        {/* Revenue by category chart */}
        <section className={cn(cardClass, "p-5 sm:p-6")}>
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.18em] text-brand uppercase">
                Aggregation chart
              </p>
              <h2 className="mt-1 text-lg font-bold tracking-tight text-ink">
                Revenue by Crop Category
              </h2>
              <p className="mt-0.5 text-xs text-ink-soft">
                Sum of VALID payments grouped by crop category (BDT)
              </p>
            </div>
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand/10 text-brand">
              <BarChart3 className="size-5" />
            </span>
          </div>

          {loading ? (
            <div className="h-72 w-full animate-pulse rounded-2xl bg-ink/[0.04]" />
          ) : chartData.length === 0 ? (
            <div className="grid h-72 place-items-center rounded-2xl border border-dashed border-ink/15 bg-white/60 text-center">
              <div>
                <Wheat className="mx-auto size-8 text-brand/60" />
                <p className="mt-2 text-sm font-semibold text-ink">
                  No validated payments yet
                </p>
                <p className="mt-1 text-xs text-ink-soft">
                  Revenue will appear here after buyers complete SSLCommerz
                  checkout.
                </p>
              </div>
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 8, right: 8, left: 0, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="4 4"
                    vertical={false}
                    stroke="rgba(16,36,26,0.08)"
                  />
                  <XAxis
                    dataKey="category"
                    tick={{ fontSize: 11, fill: "#4b5f54" }}
                    tickLine={false}
                    axisLine={{ stroke: "rgba(16,36,26,0.12)" }}
                    interval={0}
                    tickFormatter={(value: string) =>
                      String(value).length > 12
                        ? `${String(value).slice(0, 11)}…`
                        : value
                    }
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#4b5f54" }}
                    tickLine={false}
                    axisLine={false}
                    width={64}
                    tickFormatter={(value: number) =>
                      value >= 1000 ? `৳${Math.round(value / 1000)}k` : `৳${value}`
                    }
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(21,128,61,0.06)" }}
                    contentStyle={{
                      borderRadius: 16,
                      border: "1px solid rgba(16,36,26,0.1)",
                      boxShadow: "0 18px 36px -22px rgba(16,36,26,0.4)",
                      fontSize: 12,
                    }}
                    formatter={(value, name) => {
                      if (name === "revenue") return [formatBDT(Number(value)), "Revenue"];
                      return [String(value), String(name)];
                    }}
                  />
                  <Bar dataKey="revenue" radius={[8, 8, 0, 0]} maxBarSize={56}>
                    {chartData.map((entry, index) => (
                      <Cell
                        key={entry.category}
                        fill={BAR_COLORS[index % BAR_COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Side panel */}
        <section className="space-y-4">
          <div className={cn(cardClass, "p-5 sm:p-6")}>
            <h2 className="text-lg font-bold tracking-tight text-ink">
              Revenue Breakdown
            </h2>
            <p className="mt-0.5 text-xs text-ink-soft">
              Valid payments per crop category
            </p>
            {loading ? (
              <div className="mt-4 space-y-2.5">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-10 animate-pulse rounded-xl bg-ink/[0.04]"
                  />
                ))}
              </div>
            ) : chartData.length === 0 ? (
              <p className="mt-4 text-xs text-ink-soft">
                No category revenue yet.
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {chartData.map((item, index) => (
                  <li
                    key={item.category}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-white/70 px-3.5 py-2.5"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{
                          backgroundColor:
                            BAR_COLORS[index % BAR_COLORS.length],
                        }}
                      />
                      <span className="truncate text-xs font-semibold text-ink">
                        {item.category}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block text-xs font-bold text-ink">
                        {formatBDT(item.revenue)}
                      </span>
                      <span className="block text-[10px] text-ink-soft">
                        {item.payments} payment
                        {item.payments === 1 ? "" : "s"}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className={cn(cardClass, "p-5 sm:p-6")}>
            <h2 className="text-lg font-bold tracking-tight text-ink">
              Quick Links
            </h2>
            <div className="mt-4 space-y-2">
              <Link
                href="/dashboard/admin/crops"
                className={cn(secondaryButtonClass, "w-full justify-start")}
              >
                <Sprout className="size-4 text-brand" /> Manage crops
              </Link>
              <Link
                href="/dashboard/admin/users"
                className={cn(secondaryButtonClass, "w-full justify-start")}
              >
                <Users className="size-4 text-brand" /> Manage users & operators
              </Link>
              <Link
                href="/dashboard/admin/batches"
                className={cn(secondaryButtonClass, "w-full justify-start")}
              >
                <Package className="size-4 text-brand" /> Monitor all batches
              </Link>
              <Link
                href="/dashboard/admin/transactions"
                className={cn(secondaryButtonClass, "w-full justify-start")}
              >
                <Clock className="size-4 text-brand" /> View transactions
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
