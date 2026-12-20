"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Ban,
  CalendarDays,
  CheckCircle2,
  Eye,
  Loader2,
  Pencil,
  PlusCircle,
  Sprout,
  Trash2,
  Truck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { CropImage } from "@/components/crop-image";
import {
  EmptyState,
  ErrorState,
  PageHeading,
  StatusBadge,
} from "@/components/dashboard/ui";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { Modal } from "@/components/ui/modal";
import { DISTRICT_OPTIONS } from "@/lib/districts";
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
  type Batch,
  type BatchStatus,
  type Crop,
} from "@/lib/client";

interface EditFormState {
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

function toDateInput(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function soldKgOf(batch: Batch) {
  return Math.max(0, Number(batch.totalKg) - Number(batch.availableKg));
}

export default function OperatorMyBatchesPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editing, setEditing] = useState<Batch | null>(null);
  const [editForm, setEditForm] = useState<EditFormState | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editErrors, setEditErrors] = useState<Record<string, string>>({});

  const [confirmState, setConfirmState] = useState<{
    batch: Batch;
    type: "delete" | "cancel";
  } | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [statusLoadingId, setStatusLoadingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [batchesData, cropsData] = await Promise.all([
        api<Batch[]>("/api/batches/my"),
        api<Crop[]>("/api/crops?all=true"),
      ]);
      setBatches(Array.isArray(batchesData) ? batchesData : []);
      setCrops(Array.isArray(cropsData) ? cropsData : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your batches.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openEdit = (batch: Batch) => {
    setEditing(batch);
    setEditErrors({});
    setEditForm({
      cropId: batch.cropId,
      title: batch.title || "",
      description: batch.description || "",
      image: batch.image || "",
      district: batch.district || "",
      harvestDate: toDateInput(batch.harvestDate),
      totalKg: String(batch.totalKg),
      pricePerKg: String(batch.pricePerKg),
      minOrderKg: String(batch.minOrderKg),
      deliveryCharge: String(batch.deliveryCharge),
    });
  };

  const closeEdit = () => {
    if (savingEdit) return;
    setEditing(null);
    setEditForm(null);
    setEditErrors({});
  };

  const updateEdit = (key: keyof EditFormState, value: string) => {
    setEditForm((current) => (current ? { ...current, [key]: value } : current));
    if (editErrors[key]) {
      setEditErrors((current) => {
        const next = { ...current };
        delete next[key];
        return next;
      });
    }
  };

  const validateEdit = (batch: Batch) => {
    if (!editForm) return false;
    const nextErrors: Record<string, string> = {};
    const soldKg = soldKgOf(batch);

    if (!editForm.cropId) nextErrors.cropId = "Crop is required.";
    if (!editForm.title.trim()) nextErrors.title = "Title is required.";
    if (!editForm.district.trim()) nextErrors.district = "District is required.";
    if (!editForm.harvestDate) nextErrors.harvestDate = "Harvest date is required.";

    const totalKg = Number(editForm.totalKg);
    if (!Number.isInteger(totalKg) || totalKg <= 0) {
      nextErrors.totalKg = "Total kg must be a positive whole number.";
    } else if (totalKg < soldKg) {
      nextErrors.totalKg = `Total kg cannot be lower than the ${soldKg} kg already sold.`;
    }

    const price = Number(editForm.pricePerKg);
    if (!Number.isFinite(price) || price <= 0) {
      nextErrors.pricePerKg = "Price must be a positive number.";
    }
    const minOrder = Number(editForm.minOrderKg);
    if (!Number.isInteger(minOrder) || minOrder <= 0) {
      nextErrors.minOrderKg = "Minimum order must be a positive whole number.";
    }
    const delivery = Number(editForm.deliveryCharge);
    if (!Number.isFinite(delivery) || delivery < 0) {
      nextErrors.deliveryCharge = "Delivery charge cannot be negative.";
    }

    setEditErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSaveEdit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editing || !editForm) return;
    if (!validateEdit(editing)) return;

    setSavingEdit(true);
    try {
      const updated = await api<Batch>(`/api/batches/${editing._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          cropId: editForm.cropId,
          title: editForm.title.trim(),
          description: editForm.description.trim(),
          image: editForm.image.trim(),
          district: editForm.district.trim(),
          harvestDate: editForm.harvestDate,
          totalKg: Number(editForm.totalKg),
          pricePerKg: Number(editForm.pricePerKg),
          minOrderKg: Number(editForm.minOrderKg),
          deliveryCharge: Number(editForm.deliveryCharge),
        }),
      });
      toast.success("Batch updated successfully.");
      setBatches((current) =>
        current.map((item) => (item._id === editing._id ? { ...item, ...updated } : item))
      );
      setEditing(null);
      setEditForm(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update the batch.");
    } finally {
      setSavingEdit(false);
    }
  };

  const changeStatus = async (batch: Batch, status: BatchStatus) => {
    setStatusLoadingId(batch._id);
    try {
      const updated = await api<Batch>(`/api/batches/${batch._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success(
        status === "dispatched"
          ? "Batch marked as dispatched. Confirmed orders now show as dispatched."
          : "Batch marked as delivered. Dispatched orders now show as delivered."
      );
      setBatches((current) =>
        current.map((item) => (item._id === batch._id ? { ...item, ...updated } : item))
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update batch status.");
    } finally {
      setStatusLoadingId(null);
    }
  };

  const handleConfirm = async () => {
    if (!confirmState) return;
    const { batch, type } = confirmState;
    setConfirmLoading(true);
    try {
      if (type === "delete") {
        await api(`/api/batches/${batch._id}`, { method: "DELETE" });
        toast.success("Batch deleted successfully.");
        setBatches((current) => current.filter((item) => item._id !== batch._id));
      } else {
        const updated = await api<Batch>(`/api/batches/${batch._id}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status: "cancelled" }),
        });
        toast.success(
          "Batch cancelled. Any confirmed paid orders are now Refund Pending."
        );
        setBatches((current) =>
          current.map((item) => (item._id === batch._id ? { ...item, ...updated } : item))
        );
      }
      setConfirmState(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action could not be completed.");
    } finally {
      setConfirmLoading(false);
    }
  };

  // Active crops plus the batch's current crop (so an edit can keep it).
  const editCropOptions = editForm
    ? crops.filter((crop) => crop.isActive || crop._id === editing?.cropId)
    : crops.filter((crop) => crop.isActive);

  return (
    <div>
      <PageHeading
        eyebrow="Operator dashboard"
        title="My Batches"
        text="Edit open batches, move harvests through dispatch and delivery, or cancel a failed harvest."
        action={
          <Link
            href="/dashboard/operator/add-batch"
            className={cn(primaryButtonClass, "shrink-0")}
          >
            <PlusCircle className="size-4" /> Add Batch
          </Link>
        }
      />

      {loading ? (
        <div className={cn(cardClass, "space-y-3 p-5")}>
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="h-16 animate-pulse rounded-2xl bg-ink/[0.05]" />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : batches.length === 0 ? (
        <EmptyState
          icon={Sprout}
          title="You haven't posted any harvest batches yet"
          text="Create a batch from an active crop, set your total kg, price per kg and harvest date, and buyers can start pre-ordering."
          action={
            <Link href="/dashboard/operator/add-batch" className={primaryButtonClass}>
              <PlusCircle className="size-4" /> Add your first batch
            </Link>
          }
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className={cn(cardClass, "hidden overflow-hidden xl:block")}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead className="border-b border-ink/10 bg-white/60 text-[10px] font-semibold tracking-[0.14em] text-ink-soft uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Batch</th>
                    <th className="px-4 py-3.5">Crop</th>
                    <th className="px-4 py-3.5">Harvest Date</th>
                    <th className="px-4 py-3.5">Sold / Total</th>
                    <th className="px-4 py-3.5">Price</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {batches.map((batch) => {
                    const sold = soldKgOf(batch);
                    const percent = Number(batch.totalKg)
                      ? Math.min(100, Math.round((sold / Number(batch.totalKg)) * 100))
                      : 0;
                    const busy = statusLoadingId === batch._id;
                    return (
                      <tr key={batch._id} className="align-middle transition hover:bg-brand/[0.025]">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="h-12 w-16 shrink-0 overflow-hidden rounded-xl">
                              <CropImage
                                src={batch.image}
                                alt={batch.title}
                                category={batch.category}
                              />
                            </div>
                            <div className="min-w-0">
                              <Link
                                href={`/dashboard/operator/my-batches/${batch._id}`}
                                className="line-clamp-2 max-w-60 font-semibold text-ink hover:text-brand-strong"
                              >
                                {batch.title}
                              </Link>
                              <p className="mt-0.5 text-[11px] text-ink-soft">
                                {batch.district} · Min {batch.minOrderKg} kg
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-ink-soft">
                          <p className="font-semibold text-ink">{batch.cropName}</p>
                          <p className="mt-0.5">{batch.category}</p>
                        </td>
                        <td className="px-4 py-3.5 text-xs whitespace-nowrap text-ink-soft">
                          {formatDate(batch.harvestDate)}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="text-xs font-semibold whitespace-nowrap text-ink">
                            {formatQty(sold)}{" "}
                            <span className="font-normal text-ink-soft">
                              / {formatQty(batch.totalKg)}
                            </span>
                          </p>
                          <div className="mt-1.5 h-1.5 w-24 overflow-hidden rounded-full bg-ink/[0.07]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-brand"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-bold whitespace-nowrap text-ink">
                          {formatBDT(batch.pricePerKg)}/kg
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={batch.status} kind="batch" />
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            <Link
                              href={`/dashboard/operator/my-batches/${batch._id}`}
                              className="inline-flex items-center gap-1 rounded-full border border-ink/10 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink transition hover:border-brand/30"
                            >
                              <Eye className="size-3.5" /> Orders
                            </Link>
                            {batch.status === "open" && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => openEdit(batch)}
                                  className="inline-flex items-center gap-1 rounded-full border border-ink/10 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink transition hover:border-brand/30"
                                >
                                  <Pencil className="size-3.5" /> Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void changeStatus(batch, "dispatched")}
                                  disabled={busy}
                                  className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-[11px] font-semibold text-sky-700 transition hover:bg-sky-100 disabled:opacity-50"
                                >
                                  {busy ? (
                                    <Loader2 className="size-3.5 animate-spin" />
                                  ) : (
                                    <Truck className="size-3.5" />
                                  )}
                                  Mark Dispatched
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmState({ batch, type: "cancel" })
                                  }
                                  disabled={busy}
                                  className="inline-flex items-center gap-1 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-1.5 text-[11px] font-semibold text-orange-700 transition hover:bg-orange-100 disabled:opacity-50"
                                >
                                  <Ban className="size-3.5" /> Cancel Batch
                                </button>
                              </>
                            )}
                            {batch.status === "dispatched" && (
                              <button
                                type="button"
                                onClick={() => void changeStatus(batch, "delivered")}
                                disabled={busy}
                                className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
                              >
                                {busy ? (
                                  <Loader2 className="size-3.5 animate-spin" />
                                ) : (
                                  <CheckCircle2 className="size-3.5" />
                                )}
                                Mark Delivered
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setConfirmState({ batch, type: "delete" })}
                              className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-semibold text-red-600 transition hover:bg-red-100"
                            >
                              <Trash2 className="size-3.5" /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile / tablet cards */}
          <div className="grid gap-4 xl:hidden">
            {batches.map((batch) => {
              const sold = soldKgOf(batch);
              const percent = Number(batch.totalKg)
                ? Math.min(100, Math.round((sold / Number(batch.totalKg)) * 100))
                : 0;
              const busy = statusLoadingId === batch._id;
              return (
                <div key={batch._id} className={cn(cardClass, "overflow-hidden")}>
                  <div className="flex gap-3.5 p-4">
                    <div className="h-24 w-28 shrink-0 overflow-hidden rounded-2xl">
                      <CropImage
                        src={batch.image}
                        alt={batch.title}
                        category={batch.category}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/dashboard/operator/my-batches/${batch._id}`}
                          className="line-clamp-2 text-sm font-bold text-ink hover:text-brand-strong"
                        >
                          {batch.title}
                        </Link>
                        <StatusBadge status={batch.status} kind="batch" />
                      </div>
                      <p className="mt-1 text-xs text-ink-soft">
                        {batch.cropName} · {batch.district}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-ink-soft">
                        <CalendarDays className="size-3" />
                        Harvest {formatDate(batch.harvestDate)}
                      </p>
                      <p className="mt-1 text-xs font-bold text-ink">
                        {formatBDT(batch.pricePerKg)}/kg
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-ink/10 bg-white/50 px-4 py-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-ink-soft">Sold / Total</span>
                      <span className="font-semibold text-ink">
                        {formatQty(sold)} / {formatQty(batch.totalKg)}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-ink/[0.07]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-brand"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 border-t border-ink/10 px-4 py-3">
                    <Link
                      href={`/dashboard/operator/my-batches/${batch._id}`}
                      className="inline-flex items-center gap-1 rounded-full border border-ink/10 bg-white px-3 py-1.5 text-[11px] font-semibold text-ink"
                    >
                      <Eye className="size-3.5" /> View Orders
                    </Link>
                    {batch.status === "open" && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEdit(batch)}
                          className="inline-flex items-center gap-1 rounded-full border border-ink/10 bg-white px-3 py-1.5 text-[11px] font-semibold text-ink"
                        >
                          <Pencil className="size-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void changeStatus(batch, "dispatched")}
                          disabled={busy}
                          className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-3 py-1.5 text-[11px] font-semibold text-sky-700 disabled:opacity-50"
                        >
                          {busy ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <Truck className="size-3.5" />
                          )}
                          Mark Dispatched
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmState({ batch, type: "cancel" })}
                          disabled={busy}
                          className="inline-flex items-center gap-1 rounded-full border border-orange-200 bg-orange-50 px-3 py-1.5 text-[11px] font-semibold text-orange-700 disabled:opacity-50"
                        >
                          <Ban className="size-3.5" /> Cancel Batch
                        </button>
                      </>
                    )}
                    {batch.status === "dispatched" && (
                      <button
                        type="button"
                        onClick={() => void changeStatus(batch, "delivered")}
                        disabled={busy}
                        className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-700 disabled:opacity-50"
                      >
                        {busy ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="size-3.5" />
                        )}
                        Mark Delivered
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setConfirmState({ batch, type: "delete" })}
                      className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-[11px] font-semibold text-red-600"
                    >
                      <Trash2 className="size-3.5" /> Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Edit modal */}
      <Modal
        open={Boolean(editing && editForm)}
        onClose={closeEdit}
        title="Edit Harvest Batch"
        description="You can edit a batch only while it is open. Total kg cannot be lower than the kg already sold."
        maxWidth="max-w-2xl"
      >
        {editing && editForm && (
          <form onSubmit={handleSaveEdit} noValidate className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="edit-crop" className={labelClass}>
                  Crop
                </label>
                <select
                  id="edit-crop"
                  value={editForm.cropId}
                  onChange={(event) => updateEdit("cropId", event.target.value)}
                  className={inputClass}
                >
                  {editCropOptions.map((crop) => (
                    <option key={crop._id} value={crop._id}>
                      {crop.name}
                      {crop.isActive ? "" : " (inactive)"}
                    </option>
                  ))}
                </select>
                {editErrors.cropId && (
                  <p className="mt-1.5 text-xs text-red-600">{editErrors.cropId}</p>
                )}
              </div>
              <div>
                <label htmlFor="edit-title" className={labelClass}>
                  Batch Title
                </label>
                <input
                  id="edit-title"
                  type="text"
                  value={editForm.title}
                  onChange={(event) => updateEdit("title", event.target.value)}
                  className={inputClass}
                />
                {editErrors.title && (
                  <p className="mt-1.5 text-xs text-red-600">{editErrors.title}</p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="edit-description" className={labelClass}>
                  Description
                </label>
                <textarea
                  id="edit-description"
                  rows={3}
                  value={editForm.description}
                  onChange={(event) => updateEdit("description", event.target.value)}
                  className={cn(inputClass, "resize-y")}
                />
              </div>
              <div>
                <label htmlFor="edit-image" className={labelClass}>
                  Image URL
                </label>
                <input
                  id="edit-image"
                  type="url"
                  value={editForm.image}
                  onChange={(event) => updateEdit("image", event.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="edit-district" className={labelClass}>
                  District
                </label>
                <select
                  id="edit-district"
                  value={editForm.district}
                  onChange={(event) => updateEdit("district", event.target.value)}
                  className={inputClass}
                >
                  <option value="">Select district</option>
                  {DISTRICT_OPTIONS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                {editErrors.district && (
                  <p className="mt-1.5 text-xs text-red-600">{editErrors.district}</p>
                )}
              </div>
              <div>
                <label htmlFor="edit-harvest" className={labelClass}>
                  Harvest Date
                </label>
                <input
                  id="edit-harvest"
                  type="date"
                  value={editForm.harvestDate}
                  onChange={(event) => updateEdit("harvestDate", event.target.value)}
                  className={inputClass}
                />
                {editErrors.harvestDate && (
                  <p className="mt-1.5 text-xs text-red-600">{editErrors.harvestDate}</p>
                )}
              </div>
              <div>
                <label htmlFor="edit-total" className={labelClass}>
                  Total Kg
                </label>
                <input
                  id="edit-total"
                  type="number"
                  min={Math.max(1, soldKgOf(editing))}
                  step={1}
                  value={editForm.totalKg}
                  onChange={(event) => updateEdit("totalKg", event.target.value)}
                  className={inputClass}
                />
                {editErrors.totalKg ? (
                  <p className="mt-1.5 text-xs text-red-600">{editErrors.totalKg}</p>
                ) : (
                  <p className="mt-1.5 text-[11px] text-ink-soft">
                    Already sold: {formatQty(soldKgOf(editing))}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="edit-price" className={labelClass}>
                  Price per Kg (BDT)
                </label>
                <input
                  id="edit-price"
                  type="number"
                  min={1}
                  step="0.01"
                  value={editForm.pricePerKg}
                  onChange={(event) => updateEdit("pricePerKg", event.target.value)}
                  className={inputClass}
                />
                {editErrors.pricePerKg && (
                  <p className="mt-1.5 text-xs text-red-600">{editErrors.pricePerKg}</p>
                )}
              </div>
              <div>
                <label htmlFor="edit-min-order" className={labelClass}>
                  Minimum Order (kg)
                </label>
                <input
                  id="edit-min-order"
                  type="number"
                  min={1}
                  step={1}
                  value={editForm.minOrderKg}
                  onChange={(event) => updateEdit("minOrderKg", event.target.value)}
                  className={inputClass}
                />
                {editErrors.minOrderKg && (
                  <p className="mt-1.5 text-xs text-red-600">{editErrors.minOrderKg}</p>
                )}
              </div>
              <div>
                <label htmlFor="edit-delivery" className={labelClass}>
                  Delivery Charge (BDT)
                </label>
                <input
                  id="edit-delivery"
                  type="number"
                  min={0}
                  step="0.01"
                  value={editForm.deliveryCharge}
                  onChange={(event) => updateEdit("deliveryCharge", event.target.value)}
                  className={inputClass}
                />
                {editErrors.deliveryCharge && (
                  <p className="mt-1.5 text-xs text-red-600">{editErrors.deliveryCharge}</p>
                )}
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-ink/10 pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeEdit}
                disabled={savingEdit}
                className={secondaryButtonClass}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className={primaryButtonClass}
              >
                {savingEdit && <Loader2 className="size-4 animate-spin" />}
                {savingEdit ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Delete / Cancel confirmation */}
      <ConfirmModal
        open={Boolean(confirmState)}
        onClose={() => {
          if (!confirmLoading) setConfirmState(null);
        }}
        onConfirm={handleConfirm}
        loading={confirmLoading}
        tone="danger"
        title={
          confirmState?.type === "delete"
            ? "Delete this batch?"
            : "Cancel this harvest batch?"
        }
        description={
          confirmState?.type === "delete"
            ? `"${confirmState?.batch.title}" will be permanently removed. A batch can only be deleted if it has no confirmed orders. This action cannot be undone.`
            : `"${confirmState?.batch.title}" will be marked cancelled and final. All confirmed paid orders for this batch become Cancelled with payment status Refund Pending.`
        }
        confirmLabel={
          confirmState?.type === "delete" ? "Delete Batch" : "Cancel Batch"
        }
        cancelLabel={confirmState?.type === "delete" ? "Keep Batch" : "Keep It Open"}
      />
    </div>
  );
}
