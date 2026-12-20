"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
  ShoppingBasket,
  Sparkles,
  Sprout,
  Store,
  Truck,
  UserRound,
  Wheat,
} from "lucide-react";
import { toast } from "sonner";

import { CropImage } from "@/components/crop-image";
import { SiteShell } from "@/components/site/site-shell";
import { PageLoader } from "@/components/ui/page-loader";
import { authClient } from "@/lib/auth-client";
import { DISTRICT_OPTIONS } from "@/lib/districts";
import {
  api,
  cardClass,
  cn,
  daysUntil,
  formatBDT,
  formatDate,
  formatQty,
  getCategoryMeta,
  inputClass,
  labelClass,
  normalizeRole,
  primaryButtonClass,
  secondaryButtonClass,
  type Batch,
} from "@/lib/client";

interface OrderFormErrors {
  buyerPhone?: string;
  deliveryDistrict?: string;
  deliveryAddress?: string;
  quantity?: string;
}

interface CreatedOrderResult {
  order: { _id: string; tranId: string; totalAmount: number };
  gatewayPageURL?: string | null;
  paymentError?: string;
}

function isHarvestClosed(harvestDate?: string) {
  if (!harvestDate) return true;
  const date = new Date(harvestDate);
  if (Number.isNaN(date.getTime())) return true;
  date.setHours(23, 59, 59, 999);
  return date.getTime() < Date.now();
}

export default function BatchDetailsPage() {
  const params = useParams<{ id: string }>();
  const batchId = String(params?.id || "");
  const { data: session, isPending } = authClient.useSession();

  const [batch, setBatch] = useState<Batch | null>(null);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);
  const [loadError, setLoadError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [buyerPhone, setBuyerPhone] = useState("");
  const [deliveryDistrict, setDeliveryDistrict] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [quantity, setQuantity] = useState("");
  const [errors, setErrors] = useState<OrderFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<CreatedOrderResult | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setMissing(false);
    setLoadError("");

    api<Batch>(`/api/batches/${encodeURIComponent(batchId)}`)
      .then((response) => {
        if (!active) return;
        setBatch(response);
      })
      .catch((error: Error) => {
        if (!active) return;
        const message = error.message || "Batch not found.";
        if (/not found|invalid resource id/i.test(message)) {
          setMissing(true);
        } else {
          setLoadError(message);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [batchId]);

  const rawUser = session?.user;
  const role = rawUser ? normalizeRole(rawUser.role) : null;

  // Prefill the order form from the logged-in buyer's profile.
  useEffect(() => {
    if (!rawUser) return;
    setBuyerPhone((current) => current || rawUser.phone || "");
    setDeliveryDistrict((current) => current || rawUser.district || "");
    setDeliveryAddress((current) => current || rawUser.address || "");
  }, [rawUser]);

  const quantityNumber = Number(quantity);
  const quantityValid = /^\d+$/.test(String(quantity).trim()) && quantityNumber > 0;

  const summary = useMemo(() => {
    if (!batch) return { subtotal: 0, total: 0 };
    const qty = quantityValid ? quantityNumber : 0;
    const subtotal = qty * Number(batch.pricePerKg || 0);
    return {
      subtotal,
      total: subtotal + Number(batch.deliveryCharge || 0),
    };
  }, [batch, quantityNumber, quantityValid]);

  if (missing) {
    notFound();
  }

  if (loading) {
    return (
      <SiteShell>
        <PageLoader label="Loading harvest batch..." />
      </SiteShell>
    );
  }

  if (!batch) {
    return (
      <SiteShell>
        <div className="mx-auto max-w-xl px-4 py-20 text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-amber-100 text-3xl">
            🧺
          </span>
          <h1 className="mt-4 text-2xl font-bold text-ink">
            This harvest could not be loaded
          </h1>
          <p className="mt-2 text-sm leading-6 text-ink-soft">
            {loadError || "Please try again in a moment."}
          </p>
          <Link href="/batches" className={cn(primaryButtonClass, "mt-6")}>
            Back to harvest batches
          </Link>
        </div>
      </SiteShell>
    );
  }

  const meta = getCategoryMeta(batch.category);
  const soldKg = Math.max(0, Number(batch.totalKg) - Number(batch.availableKg));
  const soldPercent = Number(batch.totalKg)
    ? Math.min(100, Math.round((soldKg / Number(batch.totalKg)) * 100))
    : 0;
  const soldOut = Number(batch.availableKg) <= 0;
  const harvestClosed = isHarvestClosed(batch.harvestDate);
  const isOpen = batch.status === "open";
  const daysLeft = daysUntil(batch.harvestDate);

  let orderBlockedReason = "";
  if (!isOpen) {
    orderBlockedReason =
      batch.status === "cancelled"
        ? "This batch has been cancelled by the operator."
        : `This batch is no longer open for orders (${batch.status}).`;
  } else if (soldOut) {
    orderBlockedReason = "Sold out — every kilogram in this batch has been pre-ordered.";
  } else if (harvestClosed) {
    orderBlockedReason = "Orders for this batch have closed because the harvest date has passed.";
  }

  const canBuy = role === "user" && !orderBlockedReason;

  const handlePreOrderClick = () => {
    if (!rawUser) {
      window.location.href = `/login?next=${encodeURIComponent(`/batches/${batchId}`)}`;
      return;
    }
    if (role !== "user") {
      toast.error("Only buyers can place orders.");
      return;
    }
    if (orderBlockedReason) {
      toast.error(orderBlockedReason);
      return;
    }
    setShowForm(true);
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  };

  const validateForm = () => {
    const nextErrors: OrderFormErrors = {};
    if (!buyerPhone.trim()) {
      nextErrors.buyerPhone = "Phone number is required.";
    }
    if (!deliveryDistrict.trim()) {
      nextErrors.deliveryDistrict = "Please select your delivery district.";
    }
    if (!deliveryAddress.trim()) {
      nextErrors.deliveryAddress = "Delivery address is required.";
    }

    const trimmedQty = String(quantity).trim();
    if (!trimmedQty) {
      nextErrors.quantity = "Enter the quantity you want to pre-order.";
    } else if (!/^\d+$/.test(trimmedQty) || !Number.isInteger(Number(trimmedQty))) {
      nextErrors.quantity = "Quantity must be a whole number of kg.";
    } else if (Number(trimmedQty) < Number(batch.minOrderKg)) {
      nextErrors.quantity = `Minimum order for this batch is ${batch.minOrderKg} kg.`;
    } else if (Number(trimmedQty) > Number(batch.availableKg)) {
      nextErrors.quantity = `Only ${batch.availableKg} kg is available in this batch.`;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    setPendingOrder(null);
    try {
      const result = await api<CreatedOrderResult>("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          batchId: batch._id,
          quantityKg: Number(String(quantity).trim()),
          buyerPhone: buyerPhone.trim(),
          deliveryDistrict: deliveryDistrict.trim(),
          deliveryAddress: deliveryAddress.trim(),
        }),
      });

      if (result?.gatewayPageURL) {
        toast.success("Order created. Redirecting to secure SSLCommerz checkout...");
        window.location.href = result.gatewayPageURL;
        return;
      }

      setPendingOrder(result);
      toast.error(
        result?.paymentError ||
          "Your order was saved, but the payment gateway could not be started."
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not place your pre-order."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SiteShell>
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-ink-soft">
          <Link href="/" className="hover:text-brand-strong">
            Home
          </Link>
          <span>/</span>
          <Link href="/batches" className="hover:text-brand-strong">
            Harvest Batches
          </Link>
          <span>/</span>
          <span className="truncate font-medium text-ink">{batch.title}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:items-start">
          {/* Left column: details */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className={cn(cardClass, "overflow-hidden")}
            >
              <div className="relative h-72 w-full overflow-hidden sm:h-96">
                <CropImage
                  src={batch.image}
                  alt={batch.title}
                  category={batch.category}
                  className="h-full w-full"
                />
                <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-white/60 bg-white/90 px-3 py-1 text-[11px] font-bold tracking-wide text-brand-strong uppercase backdrop-blur">
                    {meta.emoji} {batch.cropName}
                  </span>
                  <span className="rounded-full border border-white/30 bg-white/20 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur">
                    {meta.label}
                  </span>
                </div>
                <div className="absolute top-4 right-4 flex flex-col items-end gap-2">
                  <span
                    className={cn(
                      "rounded-full px-3 py-1 text-[11px] font-bold tracking-wide uppercase",
                      soldOut
                        ? "bg-ink/85 text-white"
                        : isOpen
                          ? "bg-emerald-600/95 text-white"
                          : batch.status === "cancelled"
                            ? "bg-red-600/95 text-white"
                            : "bg-sky-600/95 text-white"
                    )}
                  >
                    {soldOut ? "Sold Out" : batch.status}
                  </span>
                  {isOpen && !harvestClosed && (
                    <span className="rounded-full border border-white/40 bg-white/85 px-3 py-1 text-[11px] font-semibold text-ink backdrop-blur">
                      <Clock className="mr-1 inline size-3.5 text-brand" />
                      {daysLeft <= 0
                        ? "Orders close today"
                        : `${daysLeft} ${daysLeft === 1 ? "day" : "days"} to harvest`}
                    </span>
                  )}
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-ink-soft">
                  <span className="inline-flex items-center gap-1.5">
                    <Store className="size-4 text-brand" />
                    {batch.farmName || batch.operatorName}
                  </span>
                  <span className="text-ink/20">•</span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-4 text-brand" />
                    {batch.district}
                  </span>
                  <span className="text-ink/20">•</span>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="size-4 text-brand" />
                    Harvest {formatDate(batch.harvestDate)}
                  </span>
                </div>

                <h1 className="mt-3 text-3xl leading-tight font-bold tracking-[-0.03em] text-ink sm:text-4xl">
                  {batch.title}
                </h1>

                <p className="mt-4 text-sm leading-7 whitespace-pre-line text-ink-soft sm:text-[0.95rem]">
                  {batch.description ||
                    "A fresh harvest batch from a verified Bangladeshi farmer group. Pre-order now before the harvest date and receive it fresh after picking."}
                </p>

                {/* Key facts */}
                <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {[
                    {
                      icon: Wheat,
                      label: "Crop",
                      value: batch.cropName,
                      hint: batch.category,
                    },
                    {
                      icon: MapPin,
                      label: "District",
                      value: batch.district,
                      hint: "Grown locally",
                    },
                    {
                      icon: CalendarDays,
                      label: "Harvest Date",
                      value: formatDate(batch.harvestDate),
                      hint: "Orders close on this date",
                    },
                    {
                      icon: Package,
                      label: "Price per kg",
                      value: formatBDT(batch.pricePerKg),
                      hint: "Full amount paid online",
                    },
                    {
                      icon: ShoppingBasket,
                      label: "Minimum Order",
                      value: formatQty(batch.minOrderKg),
                      hint: "Whole kg only",
                    },
                    {
                      icon: Truck,
                      label: "Delivery Charge",
                      value: formatBDT(batch.deliveryCharge),
                      hint: "Flat per order",
                    },
                  ].map((fact) => (
                    <div
                      key={fact.label}
                      className="rounded-2xl border border-ink/10 bg-white/70 p-4"
                    >
                      <span className="grid size-9 place-items-center rounded-xl bg-brand/10 text-brand-strong">
                        <fact.icon className="size-4.5" />
                      </span>
                      <p className="mt-3 text-[10px] font-semibold tracking-[0.14em] text-ink-soft uppercase">
                        {fact.label}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-bold text-ink">
                        {fact.value}
                      </p>
                      <p className="mt-0.5 text-[11px] text-ink-soft">{fact.hint}</p>
                    </div>
                  ))}
                </div>

                {/* Availability progress */}
                <div className="mt-7 rounded-2xl border border-ink/10 bg-white/70 p-5">
                  <div className="flex flex-wrap items-end justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-semibold tracking-[0.16em] text-ink-soft uppercase">
                        Available now
                      </p>
                      <p className="mt-1 text-2xl font-bold tracking-tight text-ink">
                        {formatQty(batch.availableKg)}
                        <span className="text-sm font-medium text-ink-soft">
                          {" "}
                          / {formatQty(batch.totalKg)}
                        </span>
                      </p>
                    </div>
                    <p className="text-xs font-semibold text-ink-soft">
                      {soldOut ? "Sold out" : `${soldPercent}% pre-ordered`}
                    </p>
                  </div>
                  <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-ink/[0.07]">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        soldOut
                          ? "bg-ink/30"
                          : soldPercent > 75
                            ? "bg-gradient-to-r from-amber-400 to-orange-500"
                            : "bg-gradient-to-r from-emerald-500 to-brand"
                      )}
                      style={{ width: `${Math.max(soldPercent, soldOut ? 100 : 3)}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs leading-6 text-ink-soft">
                    {soldOut
                      ? "Every kilogram in this harvest has been reserved by buyers."
                      : `${formatQty(soldKg)} already pre-ordered. Stock is only deducted after a validated payment.`}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Operator summary */}
            <div className={cn(cardClass, "p-6 sm:p-7")}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold tracking-tight text-ink">
                  About the farmer group
                </h2>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
                  <BadgeCheck className="size-3.5" /> Verified operator
                </span>
              </div>
              <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
                <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(145deg,#22c55e,#14532d)] text-xl font-bold text-white shadow-[0_14px_28px_-16px_rgba(20,83,45,0.9)]">
                  {(batch.farmName || batch.operatorName || "KH")
                    .split(" ")
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((part) => part[0]?.toUpperCase())
                    .join("")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-base font-bold text-ink">
                    {batch.farmName || "Local farmer group"}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-sm text-ink-soft">
                    <UserRound className="size-4 text-brand" />
                    {batch.operatorName || "Farmer operator"}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-sm text-ink-soft">
                    <MapPin className="size-4 text-brand" />
                    {batch.operator?.district || batch.district}, Bangladesh
                  </p>
                  {batch.operator?.phone && (
                    <p className="mt-0.5 flex items-center gap-1.5 text-sm text-ink-soft">
                      <Phone className="size-4 text-brand" />
                      {batch.operator.phone}
                    </p>
                  )}
                </div>
              </div>
              <p className="mt-4 rounded-2xl border border-ink/10 bg-white/70 px-4 py-3 text-xs leading-6 text-ink-soft">
                This harvest was posted by a farmer group verified by the
                KrishiHaat admin. Payment is held through SSLCommerz and the
                order follows the batch: confirmed after payment, dispatched
                after harvest and delivered to your address.
              </p>
            </div>
          </div>

          {/* Right column: pre-order panel */}
          <aside className="lg:sticky lg:top-28">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className={cn(cardClass, "overflow-hidden")}
            >
              <div className="bg-[linear-gradient(135deg,#14532d_0%,#166534_55%,#052e16_100%)] px-6 py-6 text-white">
                <p className="text-[10px] font-semibold tracking-[0.2em] text-emerald-200/80 uppercase">
                  Pre-order price
                </p>
                <div className="mt-1 flex items-end gap-2">
                  <p className="text-4xl font-bold tracking-tight">
                    {formatBDT(batch.pricePerKg)}
                  </p>
                  <p className="pb-1 text-sm text-emerald-100/75">per kg</p>
                </div>
                <p className="mt-2 text-xs text-emerald-100/75">
                  + {formatBDT(batch.deliveryCharge)} flat delivery · minimum{" "}
                  {formatQty(batch.minOrderKg)}
                </p>
              </div>

              <div className="p-6">
                {isPending ? (
                  <div className="flex items-center gap-2 text-sm text-ink-soft">
                    <span className="size-4 animate-spin rounded-full border-2 border-brand/30 border-t-brand" />
                    Checking your account...
                  </div>
                ) : !rawUser ? (
                  <>
                    <button
                      type="button"
                      onClick={handlePreOrderClick}
                      disabled={Boolean(orderBlockedReason)}
                      className={cn(primaryButtonClass, "h-12 w-full text-base")}
                    >
                      <ShoppingBasket className="size-5" />
                      Pre-order Now
                    </button>
                    <p className="mt-3 text-center text-xs leading-6 text-ink-soft">
                      Already have an account?{" "}
                      <Link
                        href={`/login?next=${encodeURIComponent(`/batches/${batchId}`)}`}
                        className="font-semibold text-brand-strong hover:underline"
                      >
                        Login
                      </Link>{" "}
                      or{" "}
                      <Link
                        href={`/register?next=${encodeURIComponent(`/batches/${batchId}`)}`}
                        className="font-semibold text-brand-strong hover:underline"
                      >
                        register as a buyer
                      </Link>{" "}
                      to place a pre-order.
                    </p>
                  </>
                ) : role !== "user" ? (
                  <>
                    <button
                      type="button"
                      disabled
                      className={cn(primaryButtonClass, "h-12 w-full text-base")}
                    >
                      <ShoppingBasket className="size-5" />
                      Pre-order Now
                    </button>
                    <p className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-xs leading-6 text-amber-800">
                      Only buyers can place orders. You are signed in as{" "}
                      {role === "admin" ? "an admin" : "an operator"}.
                    </p>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handlePreOrderClick}
                      disabled={Boolean(orderBlockedReason)}
                      className={cn(primaryButtonClass, "h-12 w-full text-base")}
                    >
                      <ShoppingBasket className="size-5" />
                      {showForm ? "Pre-order Now" : "Pre-order Now"}
                      <ArrowRight className="size-4" />
                    </button>
                    {orderBlockedReason && (
                      <p className="mt-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-center text-xs leading-6 text-red-700">
                        {orderBlockedReason}
                      </p>
                    )}

                    {showForm && canBuy && (
                      <div
                        ref={formRef}
                        className="fade-up mt-6 border-t border-ink/10 pt-6"
                      >
                        {pendingOrder && (
                          <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-6 text-amber-800">
                            <p className="font-semibold">
                              Order saved (unpaid) but payment could not start.
                            </p>
                            <p className="mt-1">
                              {pendingOrder.paymentError ||
                                "Please retry the payment from My Orders."}{" "}
                              <Link
                                href="/dashboard/user/orders"
                                className="font-semibold underline"
                              >
                                Go to My Orders
                              </Link>
                            </p>
                          </div>
                        )}

                        <form onSubmit={handleSubmit} noValidate className="space-y-4">
                          <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                              <label htmlFor="order-name" className={labelClass}>
                                Name
                              </label>
                              <input
                                id="order-name"
                                type="text"
                                readOnly
                                value={rawUser.name || ""}
                                className={inputClass}
                              />
                            </div>
                            <div>
                              <label htmlFor="order-email" className={labelClass}>
                                Email
                              </label>
                              <input
                                id="order-email"
                                type="email"
                                readOnly
                                value={rawUser.email || ""}
                                className={inputClass}
                              />
                            </div>
                          </div>

                          <div>
                            <label htmlFor="order-phone" className={labelClass}>
                              Phone
                            </label>
                            <input
                              id="order-phone"
                              type="tel"
                              value={buyerPhone}
                              onChange={(event) => {
                                setBuyerPhone(event.target.value);
                                if (errors.buyerPhone) {
                                  setErrors((current) => ({
                                    ...current,
                                    buyerPhone: undefined,
                                  }));
                                }
                              }}
                              placeholder="01XXXXXXXXX"
                              aria-invalid={Boolean(errors.buyerPhone)}
                              className={inputClass}
                            />
                            {errors.buyerPhone && (
                              <p role="alert" className="mt-1.5 text-xs text-red-600">
                                {errors.buyerPhone}
                              </p>
                            )}
                          </div>

                          <div>
                            <label htmlFor="order-district" className={labelClass}>
                              Delivery District
                            </label>
                            <select
                              id="order-district"
                              value={deliveryDistrict}
                              onChange={(event) => {
                                setDeliveryDistrict(event.target.value);
                                if (errors.deliveryDistrict) {
                                  setErrors((current) => ({
                                    ...current,
                                    deliveryDistrict: undefined,
                                  }));
                                }
                              }}
                              aria-invalid={Boolean(errors.deliveryDistrict)}
                              className={inputClass}
                            >
                              <option value="">Select a district</option>
                              {DISTRICT_OPTIONS.map((item) => (
                                <option key={item} value={item}>
                                  {item}
                                </option>
                              ))}
                            </select>
                            {errors.deliveryDistrict && (
                              <p role="alert" className="mt-1.5 text-xs text-red-600">
                                {errors.deliveryDistrict}
                              </p>
                            )}
                          </div>

                          <div>
                            <label htmlFor="order-address" className={labelClass}>
                              Delivery Address
                            </label>
                            <textarea
                              id="order-address"
                              rows={2}
                              value={deliveryAddress}
                              onChange={(event) => {
                                setDeliveryAddress(event.target.value);
                                if (errors.deliveryAddress) {
                                  setErrors((current) => ({
                                    ...current,
                                    deliveryAddress: undefined,
                                  }));
                                }
                              }}
                              placeholder="House, road, area"
                              aria-invalid={Boolean(errors.deliveryAddress)}
                              className={cn(inputClass, "resize-none")}
                            />
                            {errors.deliveryAddress && (
                              <p role="alert" className="mt-1.5 text-xs text-red-600">
                                {errors.deliveryAddress}
                              </p>
                            )}
                          </div>

                          <div>
                            <label htmlFor="order-quantity" className={labelClass}>
                              Quantity (kg)
                            </label>
                            <div className="flex gap-2">
                              <input
                                id="order-quantity"
                                type="text"
                                inputMode="numeric"
                                value={quantity}
                                onChange={(event) => {
                                  setQuantity(event.target.value.replace(/[^\d]/g, ""));
                                  if (errors.quantity) {
                                    setErrors((current) => ({
                                      ...current,
                                      quantity: undefined,
                                    }));
                                  }
                                }}
                                placeholder={`Min ${batch.minOrderKg} kg`}
                                aria-invalid={Boolean(errors.quantity)}
                                className={inputClass}
                              />
                              <button
                                type="button"
                                onClick={() => setQuantity(String(batch.minOrderKg))}
                                className={cn(secondaryButtonClass, "shrink-0 px-3 py-2 text-xs")}
                              >
                                Min
                              </button>
                              <button
                                type="button"
                                onClick={() => setQuantity(String(batch.availableKg))}
                                className={cn(secondaryButtonClass, "shrink-0 px-3 py-2 text-xs")}
                              >
                                Max
                              </button>
                            </div>
                            {errors.quantity ? (
                              <p role="alert" className="mt-1.5 text-xs text-red-600">
                                {errors.quantity}
                              </p>
                            ) : (
                              <p className="mt-1.5 text-[11px] text-ink-soft">
                                Whole kg only · min {batch.minOrderKg} kg ·{" "}
                                {batch.availableKg} kg available
                              </p>
                            )}
                          </div>

                          {/* Live price summary */}
                          <div className="space-y-2 rounded-2xl border border-ink/10 bg-[linear-gradient(135deg,rgba(220,252,231,0.55),rgba(254,243,199,0.45))] p-4 text-sm">
                            <div className="flex items-center justify-between text-ink-soft">
                              <span>
                                {quantityValid ? quantityNumber : 0} kg ×{" "}
                                {formatBDT(batch.pricePerKg)}
                              </span>
                              <span className="font-medium text-ink">
                                {formatBDT(summary.subtotal)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-ink-soft">
                              <span>Delivery charge</span>
                              <span className="font-medium text-ink">
                                {formatBDT(batch.deliveryCharge)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between border-t border-ink/10 pt-2 text-base font-bold text-ink">
                              <span>Total payable</span>
                              <span>{formatBDT(summary.total)}</span>
                            </div>
                          </div>

                          <button
                            type="submit"
                            disabled={submitting}
                            className={cn(primaryButtonClass, "h-12 w-full text-base")}
                          >
                            {submitting ? (
                              <>
                                <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                                Starting secure checkout...
                              </>
                            ) : (
                              <>
                                <ShieldCheck className="size-5" />
                                Pay {formatBDT(summary.total)} with SSLCommerz
                              </>
                            )}
                          </button>
                          <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-ink-soft">
                            <ShieldCheck className="size-3.5 text-brand" />
                            You will be redirected to SSLCommerz to pay securely in BDT.
                          </p>
                        </form>
                      </div>
                    )}
                  </>
                )}

                {/* Steps / trust */}
                <ul className="mt-6 space-y-2.5 border-t border-ink/10 pt-5 text-xs text-ink-soft">
                  {[
                    "Pay online with bKash, cards or mobile banking via SSLCommerz",
                    "Your kg is reserved only after the payment is validated",
                    "Operator dispatches after harvest — track status in your dashboard",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-brand" />
                      {item}
                    </li>
                  ))}
                </ul>

                <Link
                  href="/ai"
                  className={cn(
                    secondaryButtonClass,
                    "mt-5 w-full justify-center border-brand/15 bg-brand/5 text-brand-strong"
                  )}
                >
                  <Sparkles className="size-4" />
                  Ask Krishi Assistant about this crop
                </Link>
              </div>
            </motion.div>
          </aside>
        </div>
      </section>
    </SiteShell>
  );
}
