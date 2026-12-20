"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Leaf,
  Loader2,
  Pencil,
  PlusCircle,
  Power,
  Sprout,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { CropImage } from "@/components/crop-image";
import {
  EmptyState,
  ErrorState,
  PageHeading,
} from "@/components/dashboard/ui";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { Modal } from "@/components/ui/modal";
import {
  api,
  cardClass,
  CROP_CATEGORIES,
  cn,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
  type Crop,
} from "@/lib/client";

interface CropFormState {
  name: string;
  category: string;
  image: string;
  season: string;
  description: string;
  isActive: boolean;
}

const EMPTY_FORM: CropFormState = {
  name: "",
  category: "Fruit",
  image: "",
  season: "",
  description: "",
  isActive: true,
};

export default function AdminCropsPage() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Crop | null>(null);
  const [form, setForm] = useState<CropFormState>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Crop | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toggleId, setToggleId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api<Crop[]>("/api/crops?all=true");
      setCrops(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load crops.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEdit = (crop: Crop) => {
    setEditing(crop);
    setForm({
      name: crop.name || "",
      category: crop.category || "Fruit",
      image: crop.image || "",
      season: crop.season || "",
      description: crop.description || "",
      isActive: Boolean(crop.isActive),
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditing(null);
    setFormErrors({});
  };

  const updateField = <K extends keyof CropFormState>(
    key: K,
    value: CropFormState[K]
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (formErrors[key]) {
      setFormErrors((current) => {
        const next = { ...current };
        delete next[key as string];
        return next;
      });
    }
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (!form.name.trim()) nextErrors.name = "Crop name is required.";
    if (!CROP_CATEGORIES.includes(form.category as (typeof CROP_CATEGORIES)[number])) {
      nextErrors.category = "Choose a valid category.";
    }
    if (!form.season.trim()) nextErrors.season = "Season is required, e.g. May to July.";
    if (!form.description.trim()) {
      nextErrors.description = "Add a short description for buyers.";
    }
    setFormErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        category: form.category,
        image: form.image.trim(),
        season: form.season.trim(),
        description: form.description.trim(),
        isActive: form.isActive,
      };

      if (editing) {
        const updated = await api<Crop>(`/api/crops/${editing._id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        toast.success("Crop updated successfully.");
        setCrops((current) =>
          current.map((item) =>
            item._id === editing._id ? { ...item, ...updated } : item
          )
        );
      } else {
        const created = await api<Crop>("/api/crops", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success("Crop added successfully.");
        setCrops((current) => [created, ...current]);
      }
      setModalOpen(false);
      setEditing(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save the crop.");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (crop: Crop) => {
    setToggleId(crop._id);
    try {
      const updated = await api<Crop>(`/api/crops/${crop._id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !crop.isActive }),
      });
      toast.success(
        updated.isActive
          ? `"${crop.name}" is now active and can be used for new batches.`
          : `"${crop.name}" is now inactive. Existing batches are not affected.`
      );
      setCrops((current) =>
        current.map((item) =>
          item._id === crop._id ? { ...item, ...updated } : item
        )
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not change crop status."
      );
    } finally {
      setToggleId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api(`/api/crops/${deleteTarget._id}`, { method: "DELETE" });
      toast.success(`"${deleteTarget.name}" deleted successfully.`);
      setCrops((current) =>
        current.filter((item) => item._id !== deleteTarget._id)
      );
      setDeleteTarget(null);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "This crop could not be deleted."
      );
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const activeCount = crops.filter((crop) => crop.isActive).length;

  return (
    <div>
      <PageHeading
        eyebrow="Admin dashboard"
        title="Manage Crops"
        text="Crops are master data that operators choose from when posting a harvest batch. Inactive crops cannot be used for new batches."
        action={
          <button
            type="button"
            onClick={openAdd}
            className={cn(primaryButtonClass, "shrink-0")}
          >
            <PlusCircle className="size-4" /> Add Crop
          </button>
        }
      />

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
        <ErrorState message={error} onRetry={() => void load()} />
      ) : crops.length === 0 ? (
        <EmptyState
          icon={Leaf}
          title="No crops in the master list yet"
          text="Add crops like Himsagar Mango, Lychee or Chinigura Rice so verified operators can create harvest batches."
          action={
            <button type="button" onClick={openAdd} className={primaryButtonClass}>
              <PlusCircle className="size-4" /> Add your first crop
            </button>
          }
        />
      ) : (
        <>
          <p className="mb-4 text-xs text-ink-soft">
            {crops.length} crop{crops.length === 1 ? "" : "s"} · {activeCount}{" "}
            active · {crops.length - activeCount} inactive
          </p>

          {/* Desktop table */}
          <div className={cn(cardClass, "hidden overflow-hidden lg:block")}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="border-b border-ink/10 bg-white/60 text-[10px] font-semibold tracking-[0.14em] text-ink-soft uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Crop</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Season</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {crops.map((crop) => {
                    const busy = toggleId === crop._id;
                    return (
                      <tr
                        key={crop._id}
                        className="align-middle transition hover:bg-brand/[0.025]"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="h-12 w-16 shrink-0 overflow-hidden rounded-xl">
                              <CropImage
                                src={crop.image}
                                alt={crop.name}
                                category={crop.category}
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-ink">{crop.name}</p>
                              <p className="mt-0.5 line-clamp-1 max-w-80 text-[11px] text-ink-soft">
                                {crop.description || "No description"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex rounded-full border border-ink/10 bg-white px-2.5 py-1 text-[11px] font-semibold text-ink">
                            {crop.category}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-ink-soft">
                          {crop.season || "—"}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={cn(
                              "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold",
                              crop.isActive
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : "border-slate-200 bg-slate-100 text-slate-600"
                            )}
                          >
                            {crop.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEdit(crop)}
                              className="inline-flex items-center gap-1 rounded-full border border-ink/10 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink transition hover:border-brand/30"
                            >
                              <Pencil className="size-3.5" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => void toggleActive(crop)}
                              disabled={busy}
                              className={cn(
                                "inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-semibold transition disabled:opacity-50",
                                crop.isActive
                                  ? "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
                                  : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              )}
                            >
                              {busy ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <Power className="size-3.5" />
                              )}
                              {crop.isActive ? "Deactivate" : "Activate"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(crop)}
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
          <div className="grid gap-4 sm:grid-cols-2 lg:hidden">
            {crops.map((crop) => {
              const busy = toggleId === crop._id;
              return (
                <div key={crop._id} className={cn(cardClass, "overflow-hidden")}>
                  <div className="flex gap-3.5 p-4">
                    <div className="h-24 w-28 shrink-0 overflow-hidden rounded-2xl">
                      <CropImage
                        src={crop.image}
                        alt={crop.name}
                        category={crop.category}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-ink">{crop.name}</p>
                        <span
                          className={cn(
                            "shrink-0 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                            crop.isActive
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : "border-slate-200 bg-slate-100 text-slate-600"
                          )}
                        >
                          {crop.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-ink-soft">
                        {crop.category}
                        {crop.season ? ` · ${crop.season}` : ""}
                      </p>
                      <p className="mt-1.5 line-clamp-2 text-[11px] leading-5 text-ink-soft">
                        {crop.description || "No description"}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 border-t border-ink/10 px-4 py-3">
                    <button
                      type="button"
                      onClick={() => openEdit(crop)}
                      className="inline-flex items-center gap-1 rounded-full border border-ink/10 bg-white px-3 py-1.5 text-[11px] font-semibold text-ink"
                    >
                      <Pencil className="size-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleActive(crop)}
                      disabled={busy}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[11px] font-semibold disabled:opacity-50",
                        crop.isActive
                          ? "border-amber-200 bg-amber-50 text-amber-700"
                          : "border-emerald-200 bg-emerald-50 text-emerald-700"
                      )}
                    >
                      {busy ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Power className="size-3.5" />
                      )}
                      {crop.isActive ? "Deactivate" : "Activate"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(crop)}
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

      {/* Add / Edit modal */}
      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? "Edit Crop" : "Add Crop"}
        description={
          editing
            ? "Update the crop details. Changes apply to new batches created from this crop."
            : "Create a master crop that verified operators can choose when posting a harvest batch."
        }
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="crop-name" className={labelClass}>
                Crop Name
              </label>
              <input
                id="crop-name"
                type="text"
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                placeholder="e.g. Himsagar Mango"
                className={inputClass}
              />
              {formErrors.name && (
                <p className="mt-1.5 text-xs text-red-600">{formErrors.name}</p>
              )}
            </div>
            <div>
              <label htmlFor="crop-category" className={labelClass}>
                Category
              </label>
              <select
                id="crop-category"
                value={form.category}
                onChange={(event) => updateField("category", event.target.value)}
                className={inputClass}
              >
                {CROP_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              {formErrors.category && (
                <p className="mt-1.5 text-xs text-red-600">
                  {formErrors.category}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="crop-season" className={labelClass}>
                Season
              </label>
              <input
                id="crop-season"
                type="text"
                value={form.season}
                onChange={(event) => updateField("season", event.target.value)}
                placeholder="e.g. May to July"
                className={inputClass}
              />
              {formErrors.season && (
                <p className="mt-1.5 text-xs text-red-600">{formErrors.season}</p>
              )}
            </div>
            <div>
              <label htmlFor="crop-image" className={labelClass}>
                Image URL
              </label>
              <input
                id="crop-image"
                type="url"
                value={form.image}
                onChange={(event) => updateField("image", event.target.value)}
                placeholder="https://..."
                className={inputClass}
              />
              <p className="mt-1.5 text-[11px] text-ink-soft">
                Leave empty to show a category illustration instead.
              </p>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="crop-description" className={labelClass}>
                Description
              </label>
              <textarea
                id="crop-description"
                rows={3}
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                placeholder="Short description shown to buyers and operators"
                className={cn(inputClass, "resize-y")}
              />
              {formErrors.description && (
                <p className="mt-1.5 text-xs text-red-600">
                  {formErrors.description}
                </p>
              )}
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-ink/10 bg-white/70 px-4 py-3">
            <span>
              <span className="block text-sm font-semibold text-ink">
                Active for new batches
              </span>
              <span className="mt-0.5 block text-[11px] text-ink-soft">
                Operators can pick this crop when it is active.
              </span>
            </span>
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(event) => updateField("isActive", event.target.checked)}
              className="size-5 accent-[#15803d]"
            />
          </label>

          <div className="flex flex-col-reverse gap-2 border-t border-ink/10 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={closeModal}
              disabled={saving}
              className={secondaryButtonClass}
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className={primaryButtonClass}>
              {saving ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Saving...
                </>
              ) : editing ? (
                "Save Changes"
              ) : (
                <>
                  <Sprout className="size-4" /> Add Crop
                </>
              )}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        onConfirm={handleDelete}
        loading={deleting}
        tone="danger"
        title="Delete this crop?"
        description={`"${deleteTarget?.name || ""}" will be permanently removed from the master crop list. A crop that is used by any batch cannot be deleted — make it inactive instead.`}
        confirmLabel="Delete Crop"
        cancelLabel="Keep Crop"
      />
    </div>
  );
}
