"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  CreditCard,
  Loader2,
  MapPin,
  ShoppingBasket,
} from "lucide-react";
import { toast } from "sonner";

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
  primaryButtonClass,
  secondaryButtonClass,
  titleCase,
  type Order,
  type OrderStatus,
} from "@/lib/client";

const FILTERS: Array<{ value: "all" | OrderStatus; label: string }> = [
  { value: "all", label: "All" },
  { value: "confirmed", label: "Confirmed" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Failed" },
];

export default function UserOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payingId, setPayingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api<Order[]>("/api/orders/my");
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(
    () => (filter === "all" ? orders : orders.filter((order) => order.status === filter)),
    [orders, filter]
  );

  const handlePayNow = async (order: Order) => {
    setPayingId(order._id);
    try {
      const data = await api<{ gatewayPageURL?: string }>("/api/payments/initiate", {
        method: "POST",
        body: JSON.stringify({ orderId: order._id }),
      });
      if (data?.gatewayPageURL) {
        toast.success("Redirecting to SSLCommerz checkout...");
        window.location.href = data.gatewayPageURL;
        return;
      }
      toast.error("Could not start the payment gateway.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not start payment.");
    } finally {
      setPayingId(null);
    }
  };

  return (
    <div>
      <PageHeading
        eyebrow="Buyer dashboard"
        title="My Orders"
        text="Every harvest pre-order you have placed, with its current order and payment status."
        action={
          <Link href="/batches" className={cn(primaryButtonClass, "shrink-0")}>
            <ShoppingBasket className="size-4" /> Pre-order more
          </Link>
        }
      />

      {/* Status filter */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {FILTERS.map((item) => {
          const active = filter === item.value;
          const count =
            item.value === "all"
              ? orders.length
              : orders.filter((order) => order.status === item.value).length;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition",
                active
                  ? "border-brand bg-brand text-white shadow-[0_10px_20px_-12px_rgba(20,83,45,0.9)]"
                  : "border-ink/10 bg-white/70 text-ink-soft hover:border-brand/30 hover:text-ink"
              )}
            >
              {item.label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px]",
                  active ? "bg-white/20 text-white" : "bg-ink/[0.06] text-ink-soft"
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className={cn(cardClass, "space-y-3 p-5")}>
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-16 animate-pulse rounded-2xl bg-ink/[0.05]" />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ShoppingBasket}
          title={
            orders.length === 0
              ? "You haven't placed any pre-orders yet"
              : `No ${titleCase(filter)} orders`
          }
          text={
            orders.length === 0
              ? "Open harvest batches are waiting for buyers. Reserve fresh produce straight from verified farmer groups."
              : "Try a different status filter to see your other orders."
          }
          action={
            orders.length === 0 ? (
              <Link href="/batches" className={primaryButtonClass}>
                Browse Harvest Batches
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setFilter("all")}
                className={secondaryButtonClass}
              >
                Show all orders
              </button>
            )
          }
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className={cn(cardClass, "hidden overflow-hidden md:block")}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="border-b border-ink/10 bg-white/60 text-[10px] font-semibold tracking-[0.14em] text-ink-soft uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Batch</th>
                    <th className="px-4 py-3.5">Farm</th>
                    <th className="px-4 py-3.5">Qty</th>
                    <th className="px-4 py-3.5">Total</th>
                    <th className="px-4 py-3.5">Harvest Date</th>
                    <th className="px-4 py-3.5">Order Status</th>
                    <th className="px-4 py-3.5">Payment</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {filtered.map((order) => {
                    const canPay =
                      order.paymentStatus === "unpaid" &&
                      ["pending", "failed"].includes(order.status);
                    return (
                      <tr key={order._id} className="align-middle transition hover:bg-brand/[0.025]">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="h-12 w-16 shrink-0 overflow-hidden rounded-xl">
                              <CropImage
                                src={order.image}
                                alt={order.batchTitle}
                                category={order.cropCategory || order.cropName}
                              />
                            </div>
                            <div className="min-w-0">
                              <Link
                                href={`/batches/${order.batchId}`}
                                className="line-clamp-1 max-w-56 font-semibold text-ink hover:text-brand-strong"
                              >
                                {order.batchTitle}
                              </Link>
                              <p className="mt-0.5 text-xs text-ink-soft">
                                {order.cropName} · {order.tranId}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="max-w-36 truncate text-xs font-medium text-ink">
                            {order.farmName || "—"}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-soft">
                            <MapPin className="size-3" />
                            {order.deliveryDistrict || "—"}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-semibold whitespace-nowrap text-ink">
                          {formatQty(order.quantityKg)}
                        </td>
                        <td className="px-4 py-3.5 text-xs font-bold whitespace-nowrap text-ink">
                          {formatBDT(order.totalAmount)}
                        </td>
                        <td className="px-4 py-3.5 text-xs whitespace-nowrap text-ink-soft">
                          {formatDate(order.harvestDate)}
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={order.status} kind="order" />
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={order.paymentStatus} kind="payment" />
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          {canPay ? (
                            <button
                              type="button"
                              onClick={() => handlePayNow(order)}
                              disabled={payingId === order._id}
                              className={cn(
                                primaryButtonClass,
                                "px-3.5 py-2 text-xs whitespace-nowrap"
                              )}
                            >
                              {payingId === order._id ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <CreditCard className="size-3.5" />
                              )}
                              Pay Now
                            </button>
                          ) : (
                            <Link
                              href={`/batches/${order.batchId}`}
                              className="text-xs font-semibold text-brand-strong hover:underline"
                            >
                              View Batch
                            </Link>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="grid gap-4 md:hidden">
            {filtered.map((order) => {
              const canPay =
                order.paymentStatus === "unpaid" &&
                ["pending", "failed"].includes(order.status);
              return (
                <div key={order._id} className={cn(cardClass, "overflow-hidden")}>
                  <div className="flex gap-3 p-4">
                    <div className="h-20 w-24 shrink-0 overflow-hidden rounded-2xl">
                      <CropImage
                        src={order.image}
                        alt={order.batchTitle}
                        category={order.cropCategory || order.cropName}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/batches/${order.batchId}`}
                        className="line-clamp-2 text-sm font-bold text-ink hover:text-brand-strong"
                      >
                        {order.batchTitle}
                      </Link>
                      <p className="mt-1 text-xs text-ink-soft">
                        {order.farmName || "Farm"} · {order.cropName}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-ink-soft">
                        <CalendarDays className="size-3" />
                        Harvest {formatDate(order.harvestDate)}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 border-t border-ink/10 bg-white/50 px-4 py-3 text-xs">
                    <div>
                      <p className="text-[10px] font-semibold tracking-[0.1em] text-ink-soft uppercase">
                        Quantity
                      </p>
                      <p className="mt-0.5 font-semibold text-ink">
                        {formatQty(order.quantityKg)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold tracking-[0.1em] text-ink-soft uppercase">
                        Total Amount
                      </p>
                      <p className="mt-0.5 font-bold text-ink">
                        {formatBDT(order.totalAmount)}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <StatusBadge status={order.status} kind="order" />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <StatusBadge status={order.paymentStatus} kind="payment" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-ink/10 px-4 py-3">
                    <span className="truncate text-[11px] text-ink-soft">
                      {order.tranId}
                    </span>
                    {canPay ? (
                      <button
                        type="button"
                        onClick={() => handlePayNow(order)}
                        disabled={payingId === order._id}
                        className={cn(primaryButtonClass, "shrink-0 px-3.5 py-2 text-xs")}
                      >
                        {payingId === order._id ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <CreditCard className="size-3.5" />
                        )}
                        Pay Now
                      </button>
                    ) : (
                      <Link
                        href={`/batches/${order.batchId}`}
                        className="shrink-0 text-xs font-semibold text-brand-strong hover:underline"
                      >
                        View Batch
                      </Link>
                    )}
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
