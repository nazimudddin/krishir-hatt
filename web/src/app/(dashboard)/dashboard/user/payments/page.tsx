"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CreditCard, ReceiptText, ShoppingBasket, WalletCards } from "lucide-react";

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
  primaryButtonClass,
  type PaymentRecord,
} from "@/lib/client";

export default function UserPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api<PaymentRecord[]>("/api/payments/my");
      setPayments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load payment history.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const summary = useMemo(() => {
    const valid = payments.filter((item) => item.status === "VALID");
    return {
      validCount: valid.length,
      totalPaid: valid.reduce((sum, item) => sum + Number(item.amount || 0), 0),
      failedCount: payments.filter((item) => item.status !== "VALID").length,
    };
  }, [payments]);

  return (
    <div>
      <PageHeading
        eyebrow="Buyer dashboard"
        title="Payment History"
        text="Every SSLCommerz transaction linked to your account — validated, failed or cancelled."
        action={
          <Link href="/batches" className={cn(primaryButtonClass, "shrink-0")}>
            <ShoppingBasket className="size-4" /> Browse Batches
          </Link>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Paid"
          value={loading ? "—" : formatBDT(summary.totalPaid)}
          hint="Sum of VALID transactions"
          icon={WalletCards}
          tone="emerald"
        />
        <StatCard
          label="Valid Payments"
          value={loading ? "—" : summary.validCount}
          hint="Completed SSLCommerz payments"
          icon={CreditCard}
          tone="brand"
        />
        <StatCard
          label="Failed / Cancelled"
          value={loading ? "—" : summary.failedCount}
          hint="No money charged on these attempts"
          icon={ReceiptText}
          tone="amber"
        />
      </div>

      {loading ? (
        <div className={cn(cardClass, "space-y-3 p-5")}>
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-12 animate-pulse rounded-2xl bg-ink/[0.05]" />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : payments.length === 0 ? (
        <EmptyState
          icon={WalletCards}
          title="No payment records yet"
          text="Once you pre-order a harvest and go through SSLCommerz checkout, every transaction will appear here."
          action={
            <Link href="/batches" className={primaryButtonClass}>
              Browse Harvest Batches
            </Link>
          }
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className={cn(cardClass, "hidden overflow-hidden md:block")}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="border-b border-ink/10 bg-white/60 text-[10px] font-semibold tracking-[0.14em] text-ink-soft uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Batch / Crop</th>
                    <th className="px-4 py-3.5">Amount</th>
                    <th className="px-4 py-3.5">Transaction ID</th>
                    <th className="px-4 py-3.5">Method</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {payments.map((payment) => (
                    <tr key={payment._id} className="transition hover:bg-brand/[0.025]">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-ink">
                          {payment.batchTitle || payment.cropName || "Harvest order"}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-soft">{payment.cropName}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-bold whitespace-nowrap text-ink">
                        {formatBDT(payment.amount)}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[11px] whitespace-nowrap text-ink-soft">
                        {payment.tranId}
                      </td>
                      <td className="px-4 py-3.5 text-xs whitespace-nowrap text-ink-soft">
                        {payment.cardType || "—"}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={payment.status} kind="paymentRecord" />
                      </td>
                      <td className="px-5 py-3.5 text-right text-xs whitespace-nowrap text-ink-soft">
                        {formatDate(payment.createdAt, true)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="grid gap-4 md:hidden">
            {payments.map((payment) => (
              <div key={payment._id} className={cn(cardClass, "p-4")}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink">
                      {payment.batchTitle || payment.cropName || "Harvest order"}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-soft">{payment.cropName}</p>
                  </div>
                  <StatusBadge status={payment.status} kind="paymentRecord" />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-ink/10 pt-3 text-xs">
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.1em] text-ink-soft uppercase">
                      Amount
                    </p>
                    <p className="mt-0.5 font-bold text-ink">
                      {formatBDT(payment.amount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.1em] text-ink-soft uppercase">
                      Method
                    </p>
                    <p className="mt-0.5 text-ink">{payment.cardType || "—"}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-[10px] font-semibold tracking-[0.1em] text-ink-soft uppercase">
                      Transaction ID
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] break-all text-ink-soft">
                      {payment.tranId}
                    </p>
                  </div>
                  <div className="col-span-2 text-[11px] text-ink-soft">
                    {formatDate(payment.createdAt, true)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
