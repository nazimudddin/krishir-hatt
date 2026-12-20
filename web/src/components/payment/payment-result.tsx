"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Loader2,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { SiteShell } from "@/components/site/site-shell";
import { PageLoader } from "@/components/ui/page-loader";
import { authClient } from "@/lib/auth-client";
import {
  api,
  cardClass,
  cn,
  formatBDT,
  formatDate,
  formatQty,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
  shortId,
  titleCase,
  type Order,
} from "@/lib/client";

type PaymentKind = "success" | "fail" | "cancel";

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-ink/10 py-3 last:border-none">
      <span className="text-xs font-semibold tracking-[0.08em] text-ink-soft uppercase">
        {label}
      </span>
      <span className="text-right text-sm font-semibold text-ink">{value}</span>
    </div>
  );
}

function PaymentResultInner({ kind }: { kind: PaymentKind }) {
  const searchParams = useSearchParams();
  const { data: session, isPending } = authClient.useSession();

  const tranId = searchParams.get("tranId") || "";
  const soldOutFlag = searchParams.get("soldout") === "1";

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retrying, setRetrying] = useState(false);

  const currentUrl = `/payment/${kind}${tranId ? `?tranId=${encodeURIComponent(tranId)}` : ""}`;

  const loadOrder = useCallback(async () => {
    if (!tranId) {
      setError("No transaction reference was provided.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const found = await api<Order>(`/api/orders/tran/${encodeURIComponent(tranId)}`);
      setOrder(found);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load order details.");
    } finally {
      setLoading(false);
    }
  }, [tranId]);

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      setLoading(false);
      return;
    }
    void loadOrder();
  }, [isPending, session?.user, loadOrder]);

  const handleRetryPayment = async () => {
    if (!order?._id) return;
    setRetrying(true);
    try {
      const data = await api<{ gatewayPageURL?: string; paymentError?: string }>(
        "/api/payments/initiate",
        {
          method: "POST",
          body: JSON.stringify({ orderId: order._id }),
        }
      );
      if (data?.gatewayPageURL) {
        toast.success("Redirecting to SSLCommerz checkout...");
        window.location.href = data.gatewayPageURL;
        return;
      }
      toast.error(data?.paymentError || "Could not start the payment gateway.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not retry payment.");
    } finally {
      setRetrying(false);
    }
  };

  if (isPending || (session?.user && loading)) {
    return (
      <SiteShell>
        <PageLoader label="Confirming your payment result..." />
      </SiteShell>
    );
  }

  if (!session?.user) {
    return (
      <SiteShell>
        <section className="mx-auto max-w-lg px-4 py-16 sm:px-6">
          <div className={cn(cardClass, "p-8 text-center")}>
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand/10 text-brand-strong">
              <ShieldCheck className="size-7" />
            </span>
            <h1 className="mt-4 text-2xl font-bold text-ink">
              Sign in to view your payment result
            </h1>
            <p className="mt-2 text-sm leading-7 text-ink-soft">
              Payment details are private to the buyer who placed the order.
              Please log in with the same account to see this result.
            </p>
            <Link
              href={`/login?next=${encodeURIComponent(currentUrl)}`}
              className={cn(primaryButtonClass, "mt-6")}
            >
              Login to continue
            </Link>
          </div>
        </section>
      </SiteShell>
    );
  }

  if (kind === "success") {
    const refundPending =
      soldOutFlag || order?.paymentStatus === "refund_pending" || order?.status === "cancelled";

    return (
      <SiteShell>
        <section className="relative overflow-hidden px-4 py-14 sm:px-6 lg:px-8">
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0",
              refundPending
                ? "bg-[radial-gradient(circle_at_50%_0%,rgba(245,158,11,0.18),transparent_58%)]"
                : "bg-[radial-gradient(circle_at_50%_0%,rgba(34,197,94,0.18),transparent_58%)]"
            )}
          />
          <div className="relative mx-auto max-w-2xl">
            <div className={cn(cardClass, "overflow-hidden")}>
              <div
                className={cn(
                  "px-6 py-8 text-center text-white sm:px-10",
                  refundPending
                    ? "bg-[linear-gradient(135deg,#b45309_0%,#92400e_55%,#451a03_100%)]"
                    : "bg-[linear-gradient(135deg,#15803d_0%,#166534_50%,#052e16_100%)]"
                )}
              >
                <span
                  className={cn(
                    "mx-auto grid size-16 place-items-center rounded-full",
                    refundPending ? "bg-amber-300/20 text-amber-100" : "bg-white/15 text-lime-200"
                  )}
                >
                  {refundPending ? (
                    <AlertTriangle className="size-8" />
                  ) : (
                    <CheckCircle2 className="size-8" />
                  )}
                </span>
                <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                  {refundPending
                    ? "Payment received — but the batch sold out"
                    : "Payment successful!"}
                </h1>
                <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-white/80">
                  {refundPending
                    ? "Another buyer paid for the last kilograms before your validation finished. Your order is cancelled and marked Refund Pending — the full amount will be refunded."
                    : "Your SSLCommerz payment was validated and your harvest pre-order is confirmed."}
                </p>
              </div>

              <div className="p-6 sm:p-8">
                {error && !order && (
                  <p className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-6 text-amber-800">
                    {error}
                  </p>
                )}

                <div>
                  <DetailRow
                    label="Batch"
                    value={order?.batchTitle || "Harvest pre-order"}
                  />
                  {order && (
                    <>
                      <DetailRow label="Quantity" value={formatQty(order.quantityKg)} />
                      <DetailRow label="Farm" value={order.farmName || "—"} />
                      <DetailRow label="Amount" value={formatBDT(order.totalAmount)} />
                      <DetailRow label="Transaction ID" value={order.tranId} />
                      <DetailRow
                        label="Order Status"
                        value={
                          <span
                            className={cn(
                              "rounded-full border px-2.5 py-1 text-[11px] font-semibold",
                              order.status === "confirmed"
                                ? "border-sky-200 bg-sky-50 text-sky-700"
                                : "border-red-200 bg-red-50 text-red-600"
                            )}
                          >
                            {titleCase(order.status)}
                          </span>
                        }
                      />
                      <DetailRow
                        label="Payment Status"
                        value={
                          order.paymentStatus === "paid"
                            ? "Paid"
                            : order.paymentStatus === "refund_pending"
                              ? "Refund Pending"
                              : titleCase(order.paymentStatus)
                        }
                      />
                      <DetailRow label="Ordered On" value={formatDate(order.createdAt, true)} />
                    </>
                  )}
                  {!order && tranId && (
                    <DetailRow label="Transaction ID" value={tranId} />
                  )}
                </div>

                {refundPending && (
                  <div className="mt-5 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3 text-xs leading-6 text-orange-800">
                    Your valid payment record is kept on file. The KrishiHaat team
                    will process the refund to your original payment method. Your
                    order shows <strong>Refund Pending</strong> in My Orders.
                  </div>
                )}

                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/dashboard/user/orders"
                    className={cn(primaryButtonClass, "flex-1")}
                  >
                    <ClipboardList className="size-4" /> Go to My Orders
                  </Link>
                  {refundPending && order?.batchId ? (
                    <Link
                      href={`/batches/${order.batchId}`}
                      className={cn(secondaryButtonClass, "flex-1")}
                    >
                      <ArrowLeft className="size-4" /> Back to Batch
                    </Link>
                  ) : (
                    <Link href="/batches" className={cn(secondaryButtonClass, "flex-1")}>
                      Browse more harvests
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </SiteShell>
    );
  }

  const isCancel = kind === "cancel";
  const canRetry = Boolean(
    order &&
      order.paymentStatus === "unpaid" &&
      ["failed", "pending"].includes(order.status)
  );

  return (
    <SiteShell>
      <section className="relative overflow-hidden px-4 py-14 sm:px-6 lg:px-8">
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0",
            isCancel
              ? "bg-[radial-gradient(circle_at_50%_0%,rgba(100,116,139,0.16),transparent_58%)]"
              : "bg-[radial-gradient(circle_at_50%_0%,rgba(220,38,38,0.14),transparent_58%)]"
          )}
        />
        <div className="relative mx-auto max-w-2xl">
          <div className={cn(cardClass, "overflow-hidden")}>
            <div
              className={cn(
                "px-6 py-8 text-center text-white sm:px-10",
                isCancel
                  ? "bg-[linear-gradient(135deg,#475569_0%,#334155_55%,#0f172a_100%)]"
                  : "bg-[linear-gradient(135deg,#b91c1c_0%,#991b1b_55%,#450a0a_100%)]"
              )}
            >
              <span className="mx-auto grid size-16 place-items-center rounded-full bg-white/15 text-white">
                {isCancel ? (
                  <XCircle className="size-8" />
                ) : (
                  <AlertTriangle className="size-8" />
                )}
              </span>
              <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                {isCancel ? "Payment cancelled" : "Payment failed"}
              </h1>
              <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-white/80">
                {isCancel
                  ? "You cancelled the SSLCommerz checkout before completing payment. Nothing was charged to your account."
                  : "The payment did not go through, so nothing was charged. You can safely try the payment again."}
              </p>
            </div>

            <div className="p-6 sm:p-8">
              {error && (
                <p className="mb-4 rounded-2xl border border-ink/10 bg-ink/[0.03] px-4 py-3 text-xs leading-6 text-ink-soft">
                  {error}
                </p>
              )}

              <div>
                <DetailRow
                  label="Batch"
                  value={order?.batchTitle || "Harvest pre-order"}
                />
                {order && (
                  <>
                    <DetailRow label="Quantity" value={formatQty(order.quantityKg)} />
                    <DetailRow label="Amount" value={formatBDT(order.totalAmount)} />
                    <DetailRow label="Transaction ID" value={order.tranId} />
                    <DetailRow
                      label="Order Status"
                      value={
                        <span className="rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-600">
                          {titleCase(order.status)}
                        </span>
                      }
                    />
                    <DetailRow label="Payment Status" value="Not charged · Unpaid" />
                  </>
                )}
                {!order && tranId && (
                  <DetailRow label="Transaction ID" value={tranId} />
                )}
              </div>

              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs leading-6 text-emerald-800">
                <ShieldCheck className="mr-1.5 inline size-4" />
                Nothing was charged. Stock is only reduced after a validated
                payment, so this batch has not been affected.
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                {canRetry && (
                  <button
                    type="button"
                    onClick={handleRetryPayment}
                    disabled={retrying}
                    className={cn(primaryButtonClass, "flex-1")}
                  >
                    {retrying ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <CreditCard className="size-4" />
                    )}
                    {retrying ? "Starting checkout..." : "Retry Payment"}
                  </button>
                )}
                <Link
                  href={order?.batchId ? `/batches/${order.batchId}` : "/batches"}
                  className={cn(
                    canRetry ? secondaryButtonClass : primaryButtonClass,
                    "flex-1"
                  )}
                >
                  <ArrowLeft className="size-4" /> Back to Batch
                </Link>
                <Link
                  href="/dashboard/user/orders"
                  className={cn(secondaryButtonClass, "flex-1")}
                >
                  <ClipboardList className="size-4" /> My Orders
                </Link>
              </div>

              {canRetry && (
                <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] text-ink-soft">
                  <RefreshCw className="size-3.5 text-brand" />
                  Retrying creates a fresh SSLCommerz transaction for order{" "}
                  {shortId(order?._id)}.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}

export function PaymentResultPage({ kind }: { kind: PaymentKind }) {
  return (
    <Suspense
      fallback={
        <SiteShell>
          <PageLoader label="Loading payment result..." />
        </SiteShell>
      }
    >
      <PaymentResultInner kind={kind} />
    </Suspense>
  );
}
