"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  ImageIcon,
  Loader2,
  Lock,
  MapPin,
  Package,
  ShieldAlert,
  Sparkles,
  Sprout,
  UserRound,
  Wheat,
} from "lucide-react";
import { toast } from "sonner";

import { useDashboardUser } from "@/components/dashboard/dashboard-shell";
import { PageHeading } from "@/components/dashboard/ui";
import { DISTRICT_OPTIONS } from "@/lib/districts";
import {
  api,
  cardClass,
  cn,
  formatBDT,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
  type Batch,
  type Crop,
} from "@/lib/client";

interface BatchFormState {
  cropId: string;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: string;
  pricePerKg: string;
  minOrderKg: string;
  deliveryCharge: string;
}

type FormErrors = Partial<Record<keyof BatchFormState, string>>;

function tomorrowISO() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const INITIAL_FORM: BatchFormState = {
  cropId: "",
  title: "",
  description: "",
  image: "",
  district: "",
  harvestDate: "",
  totalKg: "",
  pricePerKg: "",
  minOrderKg: "5",
  deliveryCharge: "80",
};

export default function AddBatchPage() {
  const user = useDashboardUser();
  const router = useRouter();
  const verified = Boolean(user.isVerified);

  const [crops, setCrops] = useState<Crop[]>([]);
  const [cropsLoading, setCropsLoading] = useState(true);
  const [cropsError, setCropsError] = useState("");
  const [form, setForm] = useState<BatchFormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (!verified) {
      setCropsLoading(false);
      return;
    }
    let active = true;
    api<Crop[]>("/api/crops")
      .then((data) => {
        if (!active) return;
        setCrops(Array.isArray(data) ? data.filter((crop) => crop.isActive) : []);
        setCropsError("");
      })
      .catch((err: Error) => {
        if (!active) return;
        setCropsError(err.message || "Could not load crops.");
      })
      .finally(() => {
        if (active) setCropsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [verified]);

  const selectedCrop = useMemo(
    () => crops.find((crop) => crop._id === form.cropId) || null,
    [crops, form.cropId]
  );

  const updateField = <K extends keyof BatchFormState>(
    key: K,
    value: BatchFormState[K]
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (errors[key]) {
      setErrors((current) => ({ ...current, [key]: undefined }));
    }
  };

  const validate = () => {
    const nextErrors: FormErrors = {};

    if (!form.cropId) nextErrors.cropId = "Please choose an active crop.";
    if (!form.title.trim()) nextErrors.title = "Batch title is required.";
    if (!form.district.trim()) nextErrors.district = "District is required.";

    if (!form.harvestDate) {
      nextErrors.harvestDate = "Harvest date is required.";
    } else {
      const harvest = new Date(form.harvestDate);
      if (Number.isNaN(harvest.getTime())) {
        nextErrors.harvestDate = "Enter a valid harvest date.";
      } else if (harvest.getTime() <= Date.now()) {
        nextErrors.harvestDate = "Harvest date must be a future date.";
      }
    }

    const totalKg = Number(form.totalKg);
    if (!form.totalKg.trim() || !Number.isFinite(totalKg) || totalKg <= 0) {
      nextErrors.totalKg = "Total kg must be a positive number.";
    } else if (!Number.isInteger(totalKg)) {
      nextErrors.totalKg = "Total kg must be a whole number.";
    }

    const pricePerKg = Number(form.pricePerKg);
    if (!form.pricePerKg.trim() || !Number.isFinite(pricePerKg) || pricePerKg <= 0) {
      nextErrors.pricePerKg = "Price per kg must be a positive number.";
    }

    const minOrderKg = Number(form.minOrderKg);
    if (
      !form.minOrderKg.trim() ||
      !Number.isFinite(minOrderKg) ||
      minOrderKg <= 0
    ) {
      nextErrors.minOrderKg = "Minimum order must be a positive number.";
    } else if (!Number.isInteger(minOrderKg)) {
      nextErrors.minOrderKg = "Minimum order must be a whole number.";
    } else if (Number.isFinite(totalKg) && totalKg > 0 && minOrderKg > totalKg) {
      nextErrors.minOrderKg = "Minimum order cannot exceed the total kg.";
    }

    const deliveryCharge = Number(form.deliveryCharge);
    if (
      !form.deliveryCharge.trim() ||
      !Number.isFinite(deliveryCharge) ||
      deliveryCharge < 0
    ) {
      nextErrors.deliveryCharge = "Delivery charge cannot be negative.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleGenerateDescription = async () => {
    if (!selectedCrop) {
      toast.error("Select a crop first so the AI knows what you are describing.");
      return;
    }
    setGenerating(true);
    try {
      const data = await api<{ description: string }>("/api/ai/batch-description", {
        method: "POST",
        body: JSON.stringify({
          cropName: selectedCrop.name,
          district: form.district,
          keywords: [form.title, form.description].filter(Boolean).join(". "),
        }),
      });
      if (data?.description) {
        updateField("description", data.description);
        toast.success("AI drafted a description. Feel free to edit it.");
      } else {
        toast.error("The AI did not return a description. Please try again.");
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not generate a description."
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setSubmitting(true);
    try {
      const batch = await api<Batch>("/api/batches", {
        method: "POST",
        body: JSON.stringify({
          cropId: form.cropId,
          title: form.title.trim(),
          description: form.description.trim(),
          image: form.image.trim(),
          district: form.district.trim(),
          harvestDate: form.harvestDate,
          totalKg: Number(form.totalKg),
          pricePerKg: Number(form.pricePerKg),
          minOrderKg: Number(form.minOrderKg),
          deliveryCharge: Number(form.deliveryCharge),
        }),
      });
      toast.success("Harvest batch created successfully!");
      router.push(
        batch?._id
          ? `/dashboard/operator/my-batches/${batch._id}`
          : "/dashboard/operator/my-batches"
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not create the harvest batch."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!verified) {
    return (
      <div>
        <PageHeading
          eyebrow="Operator dashboard"
          title="Add a Harvest Batch"
          text="This page unlocks once the KrishiHaat admin verifies your operator account."
          action={
            <Link href="/dashboard/operator" className={secondaryButtonClass}>
              <ArrowLeft className="size-4" /> Back to Overview
            </Link>
          }
        />
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-7 text-center sm:p-10">
          <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-amber-100 text-amber-700">
            <Lock className="size-7" />
          </span>
          <h2 className="mt-4 text-xl font-bold text-ink">
            Your account is waiting for admin verification
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-7 text-ink-soft">
            You can create batches after you are verified. Meanwhile, make sure
            your farm name, district and contact details are complete in your
            profile so the admin can review your account quickly.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/dashboard/profile" className={primaryButtonClass}>
              <UserRound className="size-4" /> Complete profile
            </Link>
            <Link href="/dashboard/operator" className={secondaryButtonClass}>
              <ArrowLeft className="size-4" /> Back to Overview
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const sampleTotal = Number(form.totalKg) || 0;
  const samplePrice = Number(form.pricePerKg) || 0;

  return (
    <div>
      <PageHeading
        eyebrow="Operator dashboard"
        title="Add a Harvest Batch"
        text="Tell buyers what you are harvesting, how many kilograms are on offer, and your price per kilogram."
        action={
          <Link href="/dashboard/operator/my-batches" className={secondaryButtonClass}>
            <ArrowLeft className="size-4" /> My Batches
          </Link>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-start">
        <form onSubmit={handleSubmit} noValidate className={cn(cardClass, "p-5 sm:p-7")}>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="batch-crop" className={labelClass}>
                Crop <span className="text-red-500">*</span>
              </label>
              <select
                id="batch-crop"
                value={form.cropId}
                onChange={(event) => updateField("cropId", event.target.value)}
                disabled={cropsLoading}
                className={inputClass}
              >
                <option value="">
                  {cropsLoading
                    ? "Loading active crops..."
                    : crops.length === 0
                      ? "No active crops available"
                      : "Select an active crop"}
                </option>
                {crops.map((crop) => (
                  <option key={crop._id} value={crop._id}>
                    {crop.name} · {crop.category}
                  </option>
                ))}
              </select>
              {cropsError && (
                <p className="mt-1.5 text-xs text-red-600">{cropsError}</p>
              )}
              {errors.cropId && (
                <p role="alert" className="mt-1.5 text-xs text-red-600">
                  {errors.cropId}
                </p>
              )}
              {selectedCrop && (
                <p className="mt-1.5 text-[11px] text-ink-soft">
                  Season: {selectedCrop.season || "Year-round"} · Category:{" "}
                  {selectedCrop.category}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="batch-title" className={labelClass}>
                Batch Title <span className="text-red-500">*</span>
              </label>
              <input
                id="batch-title"
                type="text"
                value={form.title}
                onChange={(event) => updateField("title", event.target.value)}
                placeholder="e.g. Rajshahi Himsagar Mango, early harvest"
                className={inputClass}
              />
              {errors.title && (
                <p role="alert" className="mt-1.5 text-xs text-red-600">
                  {errors.title}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <div className="mb-1.5 flex items-center justify-between gap-3">
                <label htmlFor="batch-description" className={cn(labelClass, "mb-0")}>
                  Description
                </label>
                <button
                  type="button"
                  onClick={handleGenerateDescription}
                  disabled={generating || cropsLoading}
                  className="inline-flex items-center gap-1.5 rounded-full border border-brand/20 bg-brand/5 px-3 py-1.5 text-[11px] font-semibold text-brand-strong transition hover:bg-brand/10 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {generating ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="size-3.5" />
                  )}
                  {generating ? "Writing with AI..." : "Write with AI"}
                </button>
              </div>
              <textarea
                id="batch-description"
                rows={4}
                value={form.description}
                onChange={(event) => updateField("description", event.target.value)}
                placeholder="Details about the farm, quality, ripeness and packing. Or select a crop and let AI draft it for you."
                className={cn(inputClass, "resize-y")}
              />
              <p className="mt-1.5 text-[11px] text-ink-soft">
                Optional. Powered by Google Gemini — the API key stays on the
                KrishiHaat server.
              </p>
            </div>

            <div>
              <label htmlFor="batch-image" className={labelClass}>
                Image URL
              </label>
              <div className="relative">
                <ImageIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-soft/60" />
                <input
                  id="batch-image"
                  type="url"
                  value={form.image}
                  onChange={(event) => updateField("image", event.target.value)}
                  placeholder="https://... (defaults to crop image)"
                  className={cn(inputClass, "pl-10")}
                />
              </div>
            </div>

            <div>
              <label htmlFor="batch-district" className={labelClass}>
                District <span className="text-red-500">*</span>
              </label>
              <select
                id="batch-district"
                value={form.district}
                onChange={(event) => updateField("district", event.target.value)}
                className={inputClass}
              >
                <option value="">Select district</option>
                {DISTRICT_OPTIONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              {errors.district && (
                <p role="alert" className="mt-1.5 text-xs text-red-600">
                  {errors.district}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="batch-harvest-date" className={labelClass}>
                Harvest Date <span className="text-red-500">*</span>
              </label>
              <input
                id="batch-harvest-date"
                type="date"
                min={tomorrowISO()}
                value={form.harvestDate}
                onChange={(event) => updateField("harvestDate", event.target.value)}
                className={inputClass}
              />
              {errors.harvestDate && (
                <p role="alert" className="mt-1.5 text-xs text-red-600">
                  {errors.harvestDate}
                </p>
              )}
              <p className="mt-1.5 text-[11px] text-ink-soft">
                Must be a future date. Orders close on this date.
              </p>
            </div>

            <div>
              <label htmlFor="batch-total-kg" className={labelClass}>
                Total Kg <span className="text-red-500">*</span>
              </label>
              <input
                id="batch-total-kg"
                type="number"
                min={1}
                step={1}
                value={form.totalKg}
                onChange={(event) => updateField("totalKg", event.target.value)}
                placeholder="e.g. 2000"
                className={inputClass}
              />
              {errors.totalKg && (
                <p role="alert" className="mt-1.5 text-xs text-red-600">
                  {errors.totalKg}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="batch-price" className={labelClass}>
                Price per Kg (BDT) <span className="text-red-500">*</span>
              </label>
              <input
                id="batch-price"
                type="number"
                min={1}
                step="0.01"
                value={form.pricePerKg}
                onChange={(event) => updateField("pricePerKg", event.target.value)}
                placeholder="e.g. 120"
                className={inputClass}
              />
              {errors.pricePerKg && (
                <p role="alert" className="mt-1.5 text-xs text-red-600">
                  {errors.pricePerKg}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="batch-min-order" className={labelClass}>
                Minimum Order (kg) <span className="text-red-500">*</span>
              </label>
              <input
                id="batch-min-order"
                type="number"
                min={1}
                step={1}
                value={form.minOrderKg}
                onChange={(event) => updateField("minOrderKg", event.target.value)}
                placeholder="e.g. 5"
                className={inputClass}
              />
              {errors.minOrderKg && (
                <p role="alert" className="mt-1.5 text-xs text-red-600">
                  {errors.minOrderKg}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="batch-delivery" className={labelClass}>
                Delivery Charge (BDT) <span className="text-red-500">*</span>
              </label>
              <input
                id="batch-delivery"
                type="number"
                min={0}
                step="0.01"
                value={form.deliveryCharge}
                onChange={(event) => updateField("deliveryCharge", event.target.value)}
                placeholder="e.g. 80"
                className={inputClass}
              />
              {errors.deliveryCharge && (
                <p role="alert" className="mt-1.5 text-xs text-red-600">
                  {errors.deliveryCharge}
                </p>
              )}
              <p className="mt-1.5 text-[11px] text-ink-soft">
                Flat charge added once per order.
              </p>
            </div>
          </div>

          <div className="mt-7 flex flex-col-reverse gap-3 border-t border-ink/10 pt-6 sm:flex-row sm:justify-end">
            <Link
              href="/dashboard/operator/my-batches"
              className={secondaryButtonClass}
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting || cropsLoading}
              className={cn(primaryButtonClass, "h-11 px-6")}
            >
              {submitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Sprout className="size-4" />
              )}
              {submitting ? "Creating batch..." : "Publish Harvest Batch"}
            </button>
          </div>
        </form>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className={cn(cardClass, "p-5 sm:p-6")}>
            <h2 className="text-base font-bold text-ink">Operator Details</h2>
            <p className="mt-1 text-xs leading-6 text-ink-soft">
              Read-only — copied from your account when the batch is saved.
            </p>
            <div className="mt-4 space-y-3.5">
              <div>
                <p className={labelClass}>Operator Name</p>
                <p className="flex items-center gap-2 rounded-xl border border-ink/10 bg-ink/[0.025] px-3.5 py-2.5 text-sm text-ink">
                  <UserRound className="size-4 text-brand" />
                  {user.name}
                </p>
              </div>
              <div>
                <p className={labelClass}>Operator Email</p>
                <p className="truncate rounded-xl border border-ink/10 bg-ink/[0.025] px-3.5 py-2.5 text-sm text-ink">
                  {user.email}
                </p>
              </div>
              <div>
                <p className={labelClass}>Farm / Group Name</p>
                <p className="flex items-center gap-2 rounded-xl border border-ink/10 bg-ink/[0.025] px-3.5 py-2.5 text-sm text-ink">
                  <Wheat className="size-4 text-brand" />
                  {user.farmName || user.name}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-brand/15 bg-[linear-gradient(135deg,rgba(220,252,231,0.75),rgba(254,243,199,0.55))] p-5 sm:p-6">
            <p className="text-[10px] font-semibold tracking-[0.18em] text-brand-strong/80 uppercase">
              Batch preview
            </p>
            <div className="mt-3 space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-ink-soft">
                  <Package className="size-4 text-brand" /> Total stock
                </span>
                <span className="font-semibold text-ink">
                  {sampleTotal > 0 ? `${sampleTotal} kg` : "—"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-ink-soft">
                  <Wheat className="size-4 text-brand" /> Price
                </span>
                <span className="font-semibold text-ink">
                  {samplePrice > 0 ? `${formatBDT(samplePrice)} /kg` : "—"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-ink-soft">
                  <CalendarDays className="size-4 text-brand" /> Harvest
                </span>
                <span className="font-semibold text-ink">
                  {form.harvestDate || "—"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-ink-soft">
                  <MapPin className="size-4 text-brand" /> District
                </span>
                <span className="font-semibold text-ink">
                  {form.district || "—"}
                </span>
              </div>
              {sampleTotal > 0 && samplePrice > 0 && (
                <div className="flex items-center justify-between gap-2 border-t border-ink/10 pt-2.5">
                  <span className="text-xs text-ink-soft">Full batch value</span>
                  <span className="font-bold text-ink">
                    {formatBDT(sampleTotal * samplePrice)}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-6 text-amber-800">
            <ShieldAlert className="mt-0.5 size-4 shrink-0" />
            New batches are saved with status <strong>open</strong> and available
            kg equal to total kg. Only active crops can be used.
          </div>
        </aside>
      </div>
    </div>
  );
}
