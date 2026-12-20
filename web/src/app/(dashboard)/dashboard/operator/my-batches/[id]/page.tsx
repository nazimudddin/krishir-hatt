"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Banknote,
  CalendarDays,
  ClipboardList,
  MapPin,
  Package,
  Phone,
  Scale,
  Wheat,
} from "lucide-react";

import { CropImage } from "@/components/crop-image";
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
  secondaryButtonClass,
  type Batch,
  type Order,
} from "@/lib/client";

interface BatchOrdersResponse {
  batch: Batch;
  orders: Order[];
}

export default function OperatorBatchOrdersPage() {
  const params = useParams<{ id: string }>();
  const batchId = String(params?.id || "");

  const [batch, setBatch] = useState<Batch | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!batchId) return;
    setLoading(true);
    setError("");
    try {
      const data = await api<BatchOrdersResponse>(
        `/api/batches/${batchId}/orders`
      );
      setBatch(data?.batch || null);
      setOrders(Array.isArray(data?.orders) ? data.orders : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load batch orders."
      );
    } finally {
      setLoading(false);
    }
  }, [batchId]);

  useEffect(() => {
    void load();
  }, [load]);

  const summary = useMemo(() => {
    const paidOrders = orders.filter(
      (order) =>
        order.paymentStatus === "paid" &&
        ["confirmed", "dispatched", "delivered"].includes(order.status)
    );
    const totalKgSold = paidOrders.reduce(
      (sum, order) => sum + Number(order.quantityKg || 0),
      0
    );
    const revenue = paidOrders.reduce(
      (sum, order) => sum + Number(order.totalAmount || 0),
      0
    );
    const kgLeft = batch ? Math.max(0, Number(batch.availableKg || 0)) : 0;
    return {
      totalOrders: orders.length,
      paidOrders: paidOrders.length,
      totalKgSold,
      revenue,
      kgLeft,
    };
  }, [orders, batch]);

  if (loading) {
    return (
      <div>
        <div className="mb-6 h-8 w-56 animate-pulse rounded-full bg-ink/[0.06]" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className={cn(cardClass, "h-28 animate-pulse bg-ink/[0.03]")}
            />
          ))}
        </div>
        <div className={cn(cardClass, "mt-6 h-72 animate-pulse bg-ink/[0.03]")} />
      </div>
    );
  }

  if (error || !batch) {
    return (
      <div>
        <PageHeading
          eyebrow="Operator dashboard"
          title="Batch Orders"
          text="See every buyer who pre-ordered from this harvest batch."
        />
        <ErrorState
          message={error || "Batch not found."}
          onRetry={() => void load()}
        />
        <div className="mt-5">
          <Link
            href="/dashboard/operator/my-batches"
            className={secondaryButtonClass}
          >
            <ArrowLeft className="size-4" /> Back to My Batches
          </Link>
        </div>
      </div>
    );
  }

  const soldKg = Math.max(
    0,
    Number(batch.totalKg || 0) - Number(batch.availableKg || 0)
  );
  const soldPercent = Number(batch.totalKg)
    ? Math.min(100, Math.round((soldKg / Number(batch.totalKg)) * 100))
    : 0;

  return (
    <div>
      <Link
        href="/dashboard/operator/my-batches"
        className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-soft transition hover:text-brand-strong"
      >
        <ArrowLeft className="size-3.5" /> Back to My Batches
      </Link>

      <PageHeading
        eyebrow="Operator dashboard"
        title="Batch Orders"
        text="Buyer list for this harvest batch, with contact details, kg ordered and payment status."
        action={<StatusBadge status={batch.status} kind="batch" />}
      />

      {/* Batch summary */}
      <section className={cn(cardClass, "mb-6 overflow-hidden")}>
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
          <div className="h-24 w-full shrink-0 overflow-hidden rounded-2xl sm:h-24 sm:w-36">
            <CropImage
              src={batch.image}
              alt={batch.title}
              category={batch.category}
            />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold tracking-tight text-ink">
              {batch.title}
            </h2>
            <p className="mt-1 text-xs text-ink-soft">
              {batch.cropName} · {batch.category} · {batch.district}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-soft">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-3.5" />
                Harvest {formatDate(batch.harvestDate)}
              </span>
              <span className="font-semibold text-ink">
                {formatBDT(batch.pricePerKg)}/kg
              </span>
              <span>Min order {formatQty(batch.minOrderKg)}</span>
              <span>Delivery {formatBDT(batch.deliveryCharge)}</span>
            </div>
            <div className="mt-3">
              <div className="flex items-center justify-between text-[11px] text-ink-soft">
                <span>
                  Sold {formatQty(soldKg)} of {formatQty(batch.totalKg)}
                </span>
                <span className="font-semibold text-ink">{soldPercent}%</span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-ink/[0.07]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-brand"
                  style={{ width: `${soldPercent}%` }}
                />
              </div>
            </div>
          </div>
          <Link
            href={`/batches/${batch._id}`}
            className={cn(secondaryButtonClass, "shrink-0")}
          >
            View public page
          </Link>
        </div>
      </section>

      {/* Summary stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Orders"
          value={summary.totalOrders}
          hint={`${summary.paidOrders} paid order${summary.paidOrders === 1 ? "" : "s"}`}
          icon={ClipboardList}
          tone="brand"
        />
        <StatCard
          label="Total Kg Sold"
          value={formatQty(summary.totalKgSold)}
          hint={`${soldPercent}% of the batch sold`}
          icon={Wheat}
          tone="amber"
        />
        <StatCard
          label="Kg Left"
          value={formatQty(summary.kgLeft)}
          hint={`Out of ${formatQty(batch.totalKg)} offered`}
          icon={Scale}
          tone="sky"
        />
        <StatCard
          label="Batch Revenue"
          value={formatBDT(summary.revenue)}
          hint="Sum of paid orders including delivery"
          icon={Banknote}
          tone="emerald"
        />
      </div>

      {/* Buyer list */}
      <section className="mt-6">
        {orders.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No pre-orders yet"
            text="When buyers place and pay for pre-orders from this batch, their contact details and order status will appear here."
          />
        ) : (
          <>
            {/* Desktop table */}
            <div className={cn(cardClass, "hidden overflow-hidden xl:block")}>
              <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
                <div>
                  <h3 className="text-base font-bold text-ink">Buyer List</h3>
                  <p className="mt-0.5 text-xs text-ink-soft">
                    {orders.length} order{orders.length === 1 ? "" : "s"} for this
                    batch
                  </p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1050px] text-left text-sm">
                  <thead className="border-b border-ink/10 bg-white/60 text-[10px] font-semibold tracking-[0.14em] text-ink-soft uppercase">
                    <tr>
                      <th className="px-5 py-3.5">Buyer</th>
                      <th className="px-4 py-3.5">Phone</th>
                      <th className="px-4 py-3.5">Delivery</th>
                      <th className="px-4 py-3.5">Kg</th>
                      <th className="px-4 py-3.5">Amount</th>
                      <th className="px-4 py-3.5">Order Status</th>
                      <th className="px-5 py-3.5">Payment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/10">
                    {orders.map((order) => (
                      <tr
                        key={order._id}
                        className="align-top transition hover:bg-brand/[0.025]"
                      >
                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold text-ink">
                            {order.buyerName || "—"}
                          </p>
                          <p className="mt-0.5 text-[11px] break-all text-ink-soft">
                            {order.buyerEmail}
                          </p>
                          <p className="mt-1 text-[10px] text-ink-soft/70">
                            {formatDate(order.createdAt, true)}
                          </p>
                        </td>
                        <td className="px-4 py-4 text-xs whitespace-nowrap text-ink-soft">
                          <span className="inline-flex items-center gap-1.5">
                            <Phone className="size-3.5 text-brand" />
                            {order.buyerPhone || "—"}
                          </span>
                        </td>
                        <td className="max-w-60 px-4 py-4 text-xs text-ink-soft">
                          <p className="inline-flex items-center gap-1.5 font-semibold text-ink">
                            <MapPin className="size-3.5 text-brand" />
                            {order.deliveryDistrict || "—"}
                          </p>
                          <p className="mt-1 leading-5 break-words">
                            {order.deliveryAddress || "—"}
                          </p>
                        </td>
                        <td className="px-4 py-4 text-xs font-semibold whitespace-nowrap text-ink">
                          {formatQty(order.quantityKg)}
                        </td>
                        <td className="px-4 py-4 text-xs font-bold whitespace-nowrap text-ink">
                          {formatBDT(order.totalAmount)}
                          <p className="mt-0.5 text-[10px] font-normal text-ink-soft">
                            {formatBDT(order.pricePerKg)}/kg +{" "}
                            {formatBDT(order.deliveryCharge)}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <StatusBadge status={order.status} kind="order" />
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge
                            status={order.paymentStatus}
                            kind="payment"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile / tablet cards */}
            <div className="grid gap-4 xl:hidden">
              {orders.map((order) => (
                <div key={order._id} className={cn(cardClass, "p-4 sm:p-5")}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-ink">
                        {order.buyerName || "—"}
                      </p>
                      <p className="mt-0.5 text-[11px] break-all text-ink-soft">
                        {order.buyerEmail}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <StatusBadge status={order.status} kind="order" />
                      <StatusBadge
                        status={order.paymentStatus}
                        kind="payment"
                      />
                    </div>
                  </div>

                  <dl className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-ink/10 pt-3.5 text-xs">
                    <div>
                      <dt className="text-[10px] font-semibold tracking-[0.12em] text-ink-soft/70 uppercase">
                        Phone
                      </dt>
                      <dd className="mt-0.5 flex items-center gap-1.5 font-semibold text-ink">
                        <Phone className="size-3.5 text-brand" />
                        {order.buyerPhone || "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-semibold tracking-[0.12em] text-ink-soft/70 uppercase">
                        Quantity
                      </dt>
                      <dd className="mt-0.5 font-semibold text-ink">
                        {formatQty(order.quantityKg)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-semibold tracking-[0.12em] text-ink-soft/70 uppercase">
                        Amount
                      </dt>
                      <dd className="mt-0.5 font-bold text-ink">
                        {formatBDT(order.totalAmount)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-semibold tracking-[0.12em] text-ink-soft/70 uppercase">
                        Ordered
                      </dt>
                      <dd className="mt-0.5 text-ink-soft">
                        {formatDate(order.createdAt, true)}
                      </dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-[10px] font-semibold tracking-[0.12em] text-ink-soft/70 uppercase">
                        Delivery Address
                      </dt>
                      <dd className="mt-0.5 leading-5 text-ink-soft">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                          <MapPin className="size-3.5 text-brand" />
                          {order.deliveryDistrict || "—"}
                        </span>
                        {" · "}
                        {order.deliveryAddress || "—"}
                      </dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
