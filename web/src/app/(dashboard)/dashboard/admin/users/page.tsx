"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BadgeCheck,
  Loader2,
  Mail,
  MapPin,
  ShieldCheck,
  ShieldOff,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import {
  EmptyState,
  ErrorState,
  PageHeading,
} from "@/components/dashboard/ui";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import {
  api,
  cardClass,
  cn,
  formatDate,
  getInitials,
  normalizeRole,
  type Role,
  type UserSummary,
} from "@/lib/client";

const ROLE_FILTERS: Array<{ value: "all" | Role; label: string }> = [
  { value: "all", label: "All" },
  { value: "user", label: "Users" },
  { value: "operator", label: "Operators" },
  { value: "admin", label: "Admins" },
];

const ROLE_LABEL: Record<Role, string> = {
  user: "User",
  operator: "Operator",
  admin: "Admin",
};

const ROLE_BADGE: Record<Role, string> = {
  user: "border-sky-200 bg-sky-50 text-sky-700",
  operator: "border-emerald-200 bg-emerald-50 text-emerald-700",
  admin: "border-amber-200 bg-amber-50 text-amber-700",
};

function Avatar({ user }: { user: UserSummary }) {
  if (user.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.image}
        alt={user.name}
        className="size-10 shrink-0 rounded-full object-cover ring-2 ring-white"
      />
    );
  }
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[linear-gradient(145deg,#22c55e,#14532d)] text-[11px] font-bold text-white">
      {getInitials(user.name)}
    </span>
  );
}

export default function AdminUsersPage() {
  const [roleFilter, setRoleFilter] = useState<"all" | Role>("all");
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [unverifyTarget, setUnverifyTarget] = useState<UserSummary | null>(null);
  const [unverifying, setUnverifying] = useState(false);

  // Honour ?role=operator links from the admin overview.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const role = new URLSearchParams(window.location.search).get("role");
    if (role && ["user", "operator", "admin"].includes(role)) {
      setRoleFilter(role as Role);
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const query = roleFilter === "all" ? "" : `?role=${roleFilter}`;
      const data = await api<UserSummary[]>(`/api/admin/users${query}`);
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load users.");
    } finally {
      setLoading(false);
    }
  }, [roleFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  const verifyOperator = async (user: UserSummary) => {
    setBusyId(user.id);
    try {
      const updated = await api<UserSummary>(
        `/api/admin/users/${user.id}/verify`,
        {
          method: "PATCH",
          body: JSON.stringify({ isVerified: true }),
        }
      );
      toast.success(
        `${updated.name || user.name} is now a verified operator and can post batches.`
      );
      setUsers((current) =>
        current.map((item) =>
          item.id === user.id ? { ...item, ...updated } : item
        )
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not verify the operator."
      );
    } finally {
      setBusyId(null);
    }
  };

  const confirmUnverify = async () => {
    if (!unverifyTarget) return;
    setUnverifying(true);
    try {
      const updated = await api<UserSummary>(
        `/api/admin/users/${unverifyTarget.id}/verify`,
        {
          method: "PATCH",
          body: JSON.stringify({ isVerified: false }),
        }
      );
      toast.success(
        `${updated.name || unverifyTarget.name} can no longer create new batches.`
      );
      setUsers((current) =>
        current.map((item) =>
          item.id === unverifyTarget.id ? { ...item, ...updated } : item
        )
      );
      setUnverifyTarget(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not remove verification."
      );
    } finally {
      setUnverifying(false);
    }
  };

  const operatorCount = users.filter(
    (user) => normalizeRole(user.role) === "operator"
  ).length;
  const pendingCount = users.filter(
    (user) =>
      normalizeRole(user.role) === "operator" && !user.isVerified
  ).length;

  return (
    <div>
      <PageHeading
        eyebrow="Admin dashboard"
        title="Manage Users"
        text="Every account on KrishiHaat. Verify farmer groups so they can post harvest batches, or remove verification if needed."
      />

      {/* Role filter */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {ROLE_FILTERS.map((item) => {
          const active = roleFilter === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => setRoleFilter(item.value)}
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
        <ErrorState message={error} onRetry={() => void load()} />
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users found"
          text={
            roleFilter === "all"
              ? "Registered buyers, operators and admins will appear here."
              : `There are no accounts with the ${ROLE_LABEL[roleFilter]} role yet.`
          }
        />
      ) : (
        <>
          <p className="mb-4 text-xs text-ink-soft">
            {users.length} account{users.length === 1 ? "" : "s"} shown
            {roleFilter === "operator" || roleFilter === "all" ? (
              <>
                {" "}
                · {operatorCount} operator{operatorCount === 1 ? "" : "s"} ·{" "}
                {pendingCount} pending verification
              </>
            ) : null}
          </p>

          {/* Desktop table */}
          <div className={cn(cardClass, "hidden overflow-hidden xl:block")}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead className="border-b border-ink/10 bg-white/60 text-[10px] font-semibold tracking-[0.14em] text-ink-soft uppercase">
                  <tr>
                    <th className="px-5 py-3.5">User</th>
                    <th className="px-4 py-3.5">Role</th>
                    <th className="px-4 py-3.5">District</th>
                    <th className="px-4 py-3.5">Joined</th>
                    <th className="px-4 py-3.5">Verification</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {users.map((user) => {
                    const role = normalizeRole(user.role);
                    const busy = busyId === user.id;
                    return (
                      <tr
                        key={user.id}
                        className="align-middle transition hover:bg-brand/[0.025]"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <Avatar user={user} />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-ink">
                                {user.name}
                                {role === "operator" && user.farmName && (
                                  <span className="ml-2 text-[11px] font-normal text-ink-soft">
                                    {user.farmName}
                                  </span>
                                )}
                              </p>
                              <p className="mt-0.5 text-[11px] break-all text-ink-soft">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={cn(
                              "inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold",
                              ROLE_BADGE[role]
                            )}
                          >
                            {ROLE_LABEL[role]}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-ink-soft">
                          {user.district || "—"}
                          {user.phone && (
                            <p className="mt-0.5 text-[11px] text-ink-soft/80">
                              {user.phone}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-xs whitespace-nowrap text-ink-soft">
                          {formatDate(user.createdAt)}
                        </td>
                        <td className="px-4 py-3.5">
                          {role === "operator" ? (
                            <span
                              className={cn(
                                "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold",
                                user.isVerified
                                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                  : "border-amber-200 bg-amber-50 text-amber-700"
                              )}
                            >
                              {user.isVerified ? (
                                <BadgeCheck className="size-3.5" />
                              ) : (
                                <ShieldOff className="size-3.5" />
                              )}
                              {user.isVerified ? "Verified" : "Pending"}
                            </span>
                          ) : (
                            <span className="text-xs text-ink-soft/60">—</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          {role === "operator" ? (
                            user.isVerified ? (
                              <button
                                type="button"
                                onClick={() => setUnverifyTarget(user)}
                                disabled={busy}
                                className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-[11px] font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                              >
                                {busy ? (
                                  <Loader2 className="size-3.5 animate-spin" />
                                ) : (
                                  <ShieldOff className="size-3.5" />
                                )}
                                Unverify
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => void verifyOperator(user)}
                                disabled={busy}
                                className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
                              >
                                {busy ? (
                                  <Loader2 className="size-3.5 animate-spin" />
                                ) : (
                                  <ShieldCheck className="size-3.5" />
                                )}
                                Verify Operator
                              </button>
                            )
                          ) : (
                            <span className="text-[11px] text-ink-soft/60">
                              No actions
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile / tablet cards */}
          <div className="grid gap-4 md:grid-cols-2 xl:hidden">
            {users.map((user) => {
              const role = normalizeRole(user.role);
              const busy = busyId === user.id;
              return (
                <div key={user.id} className={cn(cardClass, "p-4 sm:p-5")}>
                  <div className="flex items-start gap-3.5">
                    <Avatar user={user} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-ink">{user.name}</p>
                        <span
                          className={cn(
                            "inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                            ROLE_BADGE[role]
                          )}
                        >
                          {ROLE_LABEL[role]}
                        </span>
                      </div>
                      <p className="mt-1 flex items-center gap-1.5 text-[11px] break-all text-ink-soft">
                        <Mail className="size-3.5 shrink-0" />
                        {user.email}
                      </p>
                      {user.farmName && role === "operator" && (
                        <p className="mt-0.5 text-[11px] text-ink-soft">
                          Farm: {user.farmName}
                        </p>
                      )}
                    </div>
                  </div>

                  <dl className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-ink/10 pt-3.5 text-xs">
                    <div>
                      <dt className="text-[10px] font-semibold tracking-[0.12em] text-ink-soft/70 uppercase">
                        District
                      </dt>
                      <dd className="mt-0.5 flex items-center gap-1 text-ink-soft">
                        <MapPin className="size-3.5 text-brand" />
                        {user.district || "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-semibold tracking-[0.12em] text-ink-soft/70 uppercase">
                        Joined
                      </dt>
                      <dd className="mt-0.5 text-ink-soft">
                        {formatDate(user.createdAt)}
                      </dd>
                    </div>
                  </dl>

                  {role === "operator" && (
                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-ink/10 pt-3.5">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold",
                          user.isVerified
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-amber-200 bg-amber-50 text-amber-700"
                        )}
                      >
                        {user.isVerified ? (
                          <BadgeCheck className="size-3.5" />
                        ) : (
                          <ShieldOff className="size-3.5" />
                        )}
                        {user.isVerified ? "Verified" : "Pending verification"}
                      </span>
                      {user.isVerified ? (
                        <button
                          type="button"
                          onClick={() => setUnverifyTarget(user)}
                          disabled={busy}
                          className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-[11px] font-semibold text-red-600 disabled:opacity-50"
                        >
                          {busy ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <ShieldOff className="size-3.5" />
                          )}
                          Unverify
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void verifyOperator(user)}
                          disabled={busy}
                          className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-700 disabled:opacity-50"
                        >
                          {busy ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <ShieldCheck className="size-3.5" />
                          )}
                          Verify Operator
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      <ConfirmModal
        open={Boolean(unverifyTarget)}
        onClose={() => {
          if (!unverifying) setUnverifyTarget(null);
        }}
        onConfirm={confirmUnverify}
        loading={unverifying}
        tone="danger"
        title="Remove operator verification?"
        description={`"${unverifyTarget?.farmName || unverifyTarget?.name || ""}" will no longer be able to create or manage new batches until verified again. Existing batches and orders are not changed.`}
        confirmLabel="Unverify Operator"
        cancelLabel="Keep Verified"
      />
    </div>
  );
}
