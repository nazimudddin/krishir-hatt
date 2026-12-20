"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Banknote,
  CreditCard,
  ReceiptText,
  WalletCards,
} from "lucide-react";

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
  type AdminStats,
  type PaymentRecord,
  type PaymentRecordStatus,
} from "@/lib/client";

const STATUS_FILTERS: Array<{ value: "all" | PaymentRecordStatus; label: string }> = [
  { value: "all", label: "All" },
  { value: "VALID", label: "Valid" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
];

export default function AdminTransactionsPage() {
  const [statusFilter, setStatusFilter] = useState<"all" | PaymentRecordStatus>("all");
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStats = useCallback(async () => {
    try {
      const data = await api<AdminStats>("/api/admin/stats");
      setStats(data || null);
    } catch {
      // The table can still render if only the revenue summary fails.
      setStats(null);
    }
  }, []);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const query = statusFilter === "all" ? "" : `?status=${statusFilter}`;
      const data = await api<PaymentRecord[]>(`/api/admin/payments${query}`);
      setPayments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load transactions."
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  useEffect(() => {
    void loadPayments();
  }, [loadPayments]);

  const validRevenue = stats?.totalRevenue ?? 0;
  const validPayments = stats?.validPayments ?? 0;
  const shownValid = payments.filter((payment) => payment.status === "VALID");
  const shownValidAmount = shownValid.reduce(
    (sum, payment) => sum + Number(payment.amount || 0),
    0
  );

  return (
    <div>
      <PageHeading
        eyebrow="Admin dashboard"
        title="Transactions"
        text="Every SSLCommerz transaction record — validated payments, failed attempts and cancelled checkouts."
      />

      {/* Total valid revenue */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Valid Revenue"
          value={formatBDT(validRevenue)}
          hint="All VALID payments across KrishiHaat (BDT)"
          icon={Banknote}
          tone="emerald"
        />
        <StatCard
          label="Valid Payments"
          value={validPayments}
          hint="Successfully validated with SSLCommerz"
          icon={ReceiptText}
          tone="brand"
        />
        <StatCard
          label="Shown in Table"
          value={loading ? "—" : payments.length}
          hint={
            statusFilter === "all"
              ? "All transaction records"
              : `Filtered by ${statusFilter}`
          }
          icon={WalletCards}
          tone="sky"
        />
        <StatCard
          label="Shown Valid Amount"
          value={loading ? "—" : formatBDT(shownValidAmount)}
          hint={`${shownValid.length} valid record${shownValid.length === 1 ? "" : "s"} in this view`}
          icon={CreditCard}
          tone="amber"
        />
      </div>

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
        <ErrorState message={error} onRetry={() => void loadPayments()} />
      ) : payments.length === 0 ? (
        <EmptyState
          icon={WalletCards}
          title="No transactions found"
          text={
            statusFilter === "all"
              ? "When buyers check out through SSLCommerz, every attempt is recorded here."
              : `There are no ${statusFilter.toLowerCase()} transaction records right now.`
          }
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className={cn(cardClass, "hidden overflow-hidden xl:block")}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] text-left text-sm">
                <thead className="border-b border-ink/10 bg-white/60 text-[10px] font-semibold tracking-[0.14em] text-ink-soft uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Transaction ID</th>
                    <th className="px-4 py-3.5">Buyer</th>
                    <th className="px-4 py-3.5">Operator</th>
                    <th className="px-4 py-3.5">Crop / Batch</th>
                    <th className="px-4 py-3.5">Amount</th>
                    <th className="px-4 py-3.5">Method</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {payments.map((payment) => (
                    <tr
                      key={payment._id}
                      className="align-middle transition hover:bg-brand/[0.025]"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-mono text-[11px] font-semibold break-all text-ink">
                          {payment.tranId}
                        </p>
                        {payment.valId && (
                          <p className="mt-0.5 font-mono text-[10px] break-all text-ink-soft/80">
                            val: {payment.valId}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <p className="font-semibold text-ink">
                          {payment.buyerName || "—"}
                        </p>
                        <p className="mt-0.5 break-all text-ink-soft">
                          {payment.buyerEmail || "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs break-all text-ink-soft">
                        {payment.operatorEmail || "—"}
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <p className="font-semibold text-ink">
                          {payment.cropName || "—"}
                        </p>
                        <p className="mt-0.5 line-clamp-1 max-w-52 text-ink-soft">
                          {payment.batchTitle || "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-bold whitespace-nowrap text-ink">
                        {formatBDT(payment.amount)}
                        <span className="ml-1 text-[10px] font-normal text-ink-soft">
                          {payment.currency || "BDT"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs whitespace-nowrap text-ink-soft">
                        {payment.cardType || "—"}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge
                          status={payment.status}
                          kind="paymentRecord"
                        />
                      </td>
                      <td className="px-5 py-3.5 text-xs whitespace-nowrap text-ink-soft">
                        {formatDate(payment.createdAt, true)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile / tablet cards */}
          <div className="grid gap-4 md:grid-cols-2 xl:hidden">
            {payments.map((payment) => (
              <div key={payment._id} className={cn(cardClass, "p-4 sm:p-5")}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-ink">
                      {formatBDT(payment.amount)}{" "}
                      <span className="text-[11px] font-normal text-ink-soft">
                        {payment.currency || "BDT"}
                      </span>
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] break-all text-ink-soft">
                      {payment.tranId}
                    </p>
                  </div>
                  <StatusBadge
                    status={payment.status}
                    kind="paymentRecord"
                  />
                </div>

                <dl className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-ink/10 pt-3.5 text-xs">
                  <div>
                    <dt className="text-[10px] font-semibold tracking-[0.12em] text-ink-soft/70 uppercase">
                      Buyer
                    </dt>
                    <dd className="mt-0.5 break-words font-semibold text-ink">
                      {payment.buyerName || "—"}
                    </dd>
                    <dd className="mt-0.5 break-all text-[11px] text-ink-soft">
                      {payment.buyerEmail || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-semibold tracking-[0.12em] text-ink-soft/70 uppercase">
                      Operator
                    </dt>
                    <dd className="mt-0.5 break-all text-ink-soft">
                      {payment.operatorEmail || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-semibold tracking-[0.12em] text-ink-soft/70 uppercase">
                      Crop / Batch
                    </dt>
                    <dd className="mt-0.5 font-semibold text-ink">
                      {payment.cropName || "—"}
                    </dd>
                    <dd className="mt-0.5 line-clamp-2 text-[11px] text-ink-soft">
                      {payment.batchTitle || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-semibold tracking-[0.12em] text-ink-soft/70 uppercase">
                      Method & Date
                    </dt>
                    <dd className="mt-0.5 text-ink-soft">
                      {payment.cardType || "—"}
                    </dd>
                    <dd className="mt-0.5 text-[11px] text-ink-soft">
                      {formatDate(payment.createdAt, true)}
                    </dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
