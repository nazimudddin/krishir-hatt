"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  ImageIcon,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  Sprout,
  Store,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import {
  useDashboardSession,
  useDashboardUser,
} from "@/components/dashboard/dashboard-shell";
import { PageHeading } from "@/components/dashboard/ui";
import { authClient } from "@/lib/auth-client";
import {
  cardClass,
  cn,
  getInitials,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
  type Role,
} from "@/lib/client";
import { DISTRICT_OPTIONS } from "@/lib/districts";

const ROLE_LABEL: Record<Role, string> = {
  user: "User (Buyer)",
  operator: "Operator (Farmer group)",
  admin: "Admin",
};

const ROLE_BADGE: Record<Role, string> = {
  user: "border-sky-200 bg-sky-50 text-sky-700",
  operator: "border-emerald-200 bg-emerald-50 text-emerald-700",
  admin: "border-amber-200 bg-amber-50 text-amber-700",
};

const ROLE_DESCRIPTION: Record<Role, string> = {
  user: "Browse fresh harvests, place pre-orders and pay farmers securely online.",
  operator: "Post harvest batches, track pre-orders and fulfil buyer deliveries.",
  admin: "Manage crops, verify operators and monitor platform analytics.",
};

interface ProfileForm {
  name: string;
  image: string;
  phone: string;
  district: string;
  address: string;
  farmName: string;
}

export default function ProfilePage() {
  const user = useDashboardUser();
  const { refreshSession } = useDashboardSession();
  const router = useRouter();

  const [form, setForm] = useState<ProfileForm>({
    name: user.name || "",
    image: user.image || "",
    phone: user.phone || "",
    district: user.district || "",
    address: user.address || "",
    farmName: user.farmName || "",
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Keep the form in sync after the session is refreshed or account switches.
  useEffect(() => {
    setForm({
      name: user.name || "",
      image: user.image || "",
      phone: user.phone || "",
      district: user.district || "",
      address: user.address || "",
      farmName: user.farmName || "",
    });
  }, [
    user.id,
    user.name,
    user.image,
    user.phone,
    user.district,
    user.address,
    user.farmName,
  ]);

  const isOperator = user.role === "operator";

  const trimmed: ProfileForm = {
    name: form.name.trim(),
    image: form.image.trim(),
    phone: form.phone.trim(),
    district: form.district.trim(),
    address: form.address.trim(),
    farmName: form.farmName.trim(),
  };

  const dirty =
    trimmed.name !== (user.name || "").trim() ||
    trimmed.image !== (user.image || "").trim() ||
    trimmed.phone !== (user.phone || "").trim() ||
    trimmed.district !== (user.district || "").trim() ||
    trimmed.address !== (user.address || "").trim() ||
    (isOperator && trimmed.farmName !== (user.farmName || "").trim());

  const updateField = (key: keyof ProfileForm, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (errors[key]) {
      setErrors((current) => {
        const next = { ...current };
        delete next[key];
        return next;
      });
    }
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (!trimmed.name) nextErrors.name = "Your name cannot be empty.";
    if (trimmed.image) {
      try {
        const parsed = new URL(trimmed.image);
        if (!["http:", "https:"].includes(parsed.protocol)) {
          nextErrors.image = "Photo URL must start with http:// or https://.";
        }
      } catch {
        nextErrors.image = "Enter a valid image URL, or leave it empty.";
      }
    }
    if (trimmed.phone && !/^[0-9+\-\s()]{6,20}$/.test(trimmed.phone)) {
      nextErrors.phone = "Enter a valid phone number.";
    }
    if (isOperator && !trimmed.farmName) {
      nextErrors.farmName = "Farm or group name is required for operators.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const { error } = await authClient.updateUser({
        name: trimmed.name,
        image: trimmed.image,
        phone: trimmed.phone,
        district: trimmed.district,
        address: trimmed.address,
        ...(isOperator ? { farmName: trimmed.farmName } : {}),
      });

      if (error) {
        toast.error(error.message || "Could not update your profile.");
        return;
      }

      await refreshSession();
      router.refresh();
      toast.success("Profile updated successfully.");
    } catch {
      toast.error("Something went wrong while saving. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const details = [
    {
      icon: Mail,
      label: "Email address",
      value: user.email || "—",
    },
    {
      icon: Phone,
      label: "Phone number",
      value: user.phone || "Not added yet",
      muted: !user.phone,
    },
    {
      icon: MapPin,
      label: "District",
      value: user.district || "Not added yet",
      muted: !user.district,
    },
    {
      icon: MapPin,
      label: isOperator ? "Farm address" : "Delivery address",
      value: user.address || "Not added yet",
      muted: !user.address,
    },
    {
      icon: ShieldCheck,
      label: "Account type",
      value: ROLE_LABEL[user.role],
      hint: "Your role is assigned when you sign up and cannot be changed here.",
    },
  ];

  return (
    <div>
      <PageHeading
        eyebrow="Profile"
        title="Your account"
        text={`Keep your details up to date so ${isOperator ? "buyers" : "operators"} can reach you about orders. Your name and photo update instantly in the navbar and top bar.`}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)]">
        {/* Identity + details */}
        <section className={cn(cardClass, "h-fit overflow-hidden")}>
          <div className="relative overflow-hidden bg-[linear-gradient(130deg,#14532d_0%,#166534_52%,#052e16_100%)] px-6 pt-7 pb-14 text-white">
            <div aria-hidden="true" className="hero-grid absolute inset-0 opacity-25" />
            <div
              aria-hidden="true"
              className="absolute -top-16 -right-8 size-48 rounded-full bg-lime-400/15 blur-3xl"
            />
            <div className="relative">
              <p className="text-[10px] font-semibold tracking-[0.22em] text-lime-200/80 uppercase">
                KrishiHaat member
              </p>
              <p className="mt-1 text-xs text-emerald-50/70">
                {ROLE_DESCRIPTION[user.role]}
              </p>
            </div>
          </div>

          <div className="px-6 pb-6">
            <div className="flex items-start gap-4">
              {user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.image}
                  alt={user.name}
                  className="relative z-10 -mt-10 size-20 shrink-0 rounded-3xl border-4 border-ivory object-cover shadow-[0_18px_34px_-18px_rgba(20,83,45,0.9)]"
                />
              ) : (
                <span className="relative z-10 -mt-10 grid size-20 shrink-0 place-items-center rounded-3xl border-4 border-ivory bg-[linear-gradient(145deg,#22c55e,#14532d)] text-2xl font-bold text-white shadow-[0_18px_34px_-18px_rgba(20,83,45,0.9)]">
                  {getInitials(user.name)}
                </span>
              )}
              <div className="min-w-0 pt-1">
                <h2 className="truncate text-xl font-bold tracking-tight text-ink">
                  {user.name}
                </h2>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <span
                    className={cn(
                      "inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold",
                      ROLE_BADGE[user.role]
                    )}
                  >
                    {user.role === "user"
                      ? "User"
                      : user.role === "operator"
                        ? "Operator"
                        : "Admin"}
                  </span>
                  {isOperator && (
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold",
                        user.isVerified
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-amber-200 bg-amber-50 text-amber-700"
                      )}
                    >
                      <BadgeCheck className="size-3" />
                      {user.isVerified ? "Verified" : "Pending verification"}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {isOperator && user.farmName && (
              <div className="mt-5 flex items-center gap-2.5 rounded-2xl border border-brand/15 bg-brand/5 px-4 py-3">
                <Store className="size-4 shrink-0 text-brand" />
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold tracking-[0.14em] text-ink-soft/70 uppercase">
                    Farm / Group
                  </p>
                  <p className="truncate text-sm font-semibold text-ink">
                    {user.farmName}
                  </p>
                </div>
              </div>
            )}

            <dl className="mt-6 space-y-4 border-t border-ink/10 pt-5">
              {details.map((item) => (
                <div key={item.label} className="flex items-start gap-3.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-brand/10 text-brand">
                    <item.icon className="size-4.5" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-[10px] font-semibold tracking-[0.14em] text-ink-soft/70 uppercase">
                      {item.label}
                    </dt>
                    <dd
                      className={cn(
                        "mt-0.5 text-sm font-semibold break-words",
                        item.muted
                          ? "font-normal text-ink-soft/70 italic"
                          : "text-ink"
                      )}
                    >
                      {item.value}
                    </dd>
                    {item.hint && (
                      <p className="mt-0.5 text-[11px] leading-5 text-ink-soft/80">
                        {item.hint}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Edit form */}
        <section className={cn(cardClass, "p-6 sm:p-7")}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-ink">
                Edit profile
              </h2>
              <p className="mt-1 text-sm leading-6 text-ink-soft">
                Update your name, photo and contact details. Your email and
                account type stay the same.
              </p>
            </div>
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand/10 text-brand">
              <UserRound className="size-5" />
            </span>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="profile-name" className={labelClass}>
                  Full name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  placeholder="e.g. Rahim Uddin"
                  autoComplete="name"
                  className={inputClass}
                />
                {errors.name && (
                  <p className="mt-1.5 text-xs text-red-600">{errors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="profile-email" className={labelClass}>
                  Email address
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={user.email || ""}
                  disabled
                  readOnly
                  className={inputClass}
                />
                <p className="mt-1.5 text-[11px] text-ink-soft/80">
                  Used to sign in and cannot be changed.
                </p>
              </div>
            </div>

            <div>
              <label htmlFor="profile-image" className={labelClass}>
                Photo URL
              </label>
              <div className="flex items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-2xl border border-ink/10 bg-white text-ink-soft">
                  {trimmed.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={trimmed.image}
                      alt="Photo preview"
                      className="size-full object-cover"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <ImageIcon className="size-5" />
                  )}
                </span>
                <input
                  id="profile-image"
                  type="url"
                  value={form.image}
                  onChange={(event) => updateField("image", event.target.value)}
                  placeholder="https://i.ibb.co/... (ImgBB or any image host)"
                  className={inputClass}
                />
              </div>
              {errors.image ? (
                <p className="mt-1.5 text-xs text-red-600">{errors.image}</p>
              ) : (
                <p className="mt-1.5 text-[11px] text-ink-soft/80">
                  Paste a link to a square photo (upload to ImgBB or any image
                  host). Leave empty to use your initials.
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="profile-phone" className={labelClass}>
                  Phone number
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(event) => updateField("phone", event.target.value)}
                  placeholder="01XXXXXXXXX"
                  autoComplete="tel"
                  className={inputClass}
                />
                {errors.phone && (
                  <p className="mt-1.5 text-xs text-red-600">{errors.phone}</p>
                )}
              </div>

              <div>
                <label htmlFor="profile-district" className={labelClass}>
                  District
                </label>
                <select
                  id="profile-district"
                  value={form.district}
                  onChange={(event) =>
                    updateField("district", event.target.value)
                  }
                  className={inputClass}
                >
                  <option value="">Select district</option>
                  {DISTRICT_OPTIONS.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {isOperator && (
              <div>
                <label htmlFor="profile-farm" className={labelClass}>
                  Farm / Group Name
                </label>
                <input
                  id="profile-farm"
                  type="text"
                  value={form.farmName}
                  onChange={(event) =>
                    updateField("farmName", event.target.value)
                  }
                  placeholder="e.g. Barind Mango Growers"
                  className={inputClass}
                />
                {errors.farmName ? (
                  <p className="mt-1.5 text-xs text-red-600">
                    {errors.farmName}
                  </p>
                ) : (
                  <p className="mt-1.5 text-[11px] text-ink-soft/80">
                    Shown on your harvest batches so buyers know your farm.
                  </p>
                )}
              </div>
            )}

            <div>
              <label htmlFor="profile-address" className={labelClass}>
                {isOperator ? "Farm address" : "Delivery address"}
              </label>
              <textarea
                id="profile-address"
                value={form.address}
                onChange={(event) =>
                  updateField("address", event.target.value)
                }
                rows={3}
                placeholder={
                  isOperator
                    ? "Village, upazila, district"
                    : "House, road, area, district"
                }
                autoComplete="street-address"
                className={cn(inputClass, "resize-none")}
              />
              <p className="mt-1.5 text-[11px] text-ink-soft/80">
                {isOperator
                  ? "Used as your farm location when posting harvest batches."
                  : "Prefills the delivery address when you place a pre-order."}
              </p>
            </div>

            <div className="flex flex-col-reverse gap-2.5 border-t border-ink/10 pt-5 sm:flex-row sm:items-center sm:justify-end">
              {dirty && (
                <button
                  type="button"
                  onClick={() => {
                    setForm({
                      name: user.name || "",
                      image: user.image || "",
                      phone: user.phone || "",
                      district: user.district || "",
                      address: user.address || "",
                      farmName: user.farmName || "",
                    });
                    setErrors({});
                  }}
                  disabled={saving}
                  className={secondaryButtonClass}
                >
                  Reset
                </button>
              )}
              <button
                type="submit"
                disabled={saving || !dirty}
                className={primaryButtonClass}
              >
                {saving ? (
                  <>
                    <Loader2 className="size-4 animate-spin" /> Saving...
                  </>
                ) : (
                  <>
                    <Save className="size-4" /> Save changes
                  </>
                )}
              </button>
            </div>
          </form>

          {isOperator && !user.isVerified && (
            <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-900">
              <Sprout className="mt-0.5 size-4.5 shrink-0" />
              <p className="leading-6">
                Your operator account is still waiting for admin verification.
                You can complete your farm profile now and add batches once
                you&apos;re verified.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
