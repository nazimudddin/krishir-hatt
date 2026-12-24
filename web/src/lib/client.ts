export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

export const cn = (
  ...classes: Array<string | false | null | undefined>
) => classes.filter(Boolean).join(" ");

export type Role = "user" | "operator" | "admin";

const VALID_ROLES = new Set<Role>(["user", "operator", "admin"]);

export function normalizeRole(value: unknown): Role {
  const role = String(value || "").trim().toLowerCase();
  if (role === "buyer") return "user";
  if (role === "farmer") return "operator";
  return VALID_ROLES.has(role as Role) ? (role as Role) : "user";
}

export function dashboardPathForRole(value: unknown): string {
  const role = normalizeRole(value);
  if (role === "admin") return "/dashboard/admin";
  if (role === "operator") return "/dashboard/operator";
  return "/dashboard/user";
}

/** Allow only safe internal relative redirect paths after auth. */
export function safeRedirectPath(
  value?: string | null,
  fallback = "/dashboard"
): string {
  const target = String(value || "").trim();
  if (
    !target ||
    !target.startsWith("/") ||
    target.startsWith("//") ||
    target.startsWith("/\\")
  ) {
    return fallback;
  }
  if (
    target.startsWith("/sign-in") ||
    target.startsWith("/sign-up") ||
    target.startsWith("/login") ||
    target.startsWith("/register")
  ) {
    return fallback;
  }
  return target;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  district?: string;
  address?: string;
  farmName?: string;
  image?: string | null;
  isVerified?: boolean;
}

export const CROP_CATEGORIES = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
] as const;

export type CropCategory = (typeof CROP_CATEGORIES)[number];

export const CATEGORY_META: Record<
  string,
  { label: string; emoji: string; tint: string }
> = {
  Fruit: {
    label: "Fruit",
    emoji: "🥭",
    tint: "from-orange-100 via-amber-50 to-rose-100",
  },
  Vegetable: {
    label: "Vegetable",
    emoji: "🥬",
    tint: "from-lime-100 via-emerald-50 to-green-100",
  },
  "Rice & Grain": {
    label: "Rice & Grain",
    emoji: "🌾",
    tint: "from-amber-100 via-yellow-50 to-orange-100",
  },
  Fish: {
    label: "Fish",
    emoji: "🐟",
    tint: "from-sky-100 via-cyan-50 to-teal-100",
  },
  "Honey & Dairy": {
    label: "Honey & Dairy",
    emoji: "🍯",
    tint: "from-yellow-100 via-amber-50 to-orange-100",
  },
  Spice: {
    label: "Spice",
    emoji: "🌶️",
    tint: "from-red-100 via-orange-50 to-amber-100",
  },
};

export function getCategoryMeta(category?: string | null) {
  const raw = String(category || "").trim();
  if (raw && CATEGORY_META[raw]) return CATEGORY_META[raw];
  const lower = raw.toLowerCase();
  const foundKey = Object.keys(CATEGORY_META).find(
    (key) => key.toLowerCase() === lower
  );
  if (foundKey) return CATEGORY_META[foundKey];
  if (["fruit"].includes(lower)) return CATEGORY_META.Fruit;
  if (["vegetable", "other"].includes(lower)) return CATEGORY_META.Vegetable;
  if (["grain", "rice", "rice & grain"].includes(lower)) return CATEGORY_META["Rice & Grain"];
  if (lower === "fish") return CATEGORY_META.Fish;
  if (["dairy", "honey", "honey & dairy"].includes(lower)) return CATEGORY_META["Honey & Dairy"];
  if (lower === "spice") return CATEGORY_META.Spice;
  return { label: raw || "Other", emoji: "🌱", tint: "from-emerald-100 via-lime-50 to-amber-100" };
}

export const CATEGORY_OPTIONS = CROP_CATEGORIES.map((value) => ({
  value,
  ...CATEGORY_META[value],
}));

export interface Crop {
  _id: string;
  name: string;
  category: string;
  image: string;
  season: string;
  description: string;
  isActive: boolean;
  createdAt: string;
}

export type BatchStatus = "open" | "dispatched" | "delivered" | "cancelled";

export interface BatchOperator {
  name: string;
  email: string;
  farmName: string;
  phone?: string;
  district?: string;
}

export interface Batch {
  _id: string;
  cropId: string;
  cropName: string;
  category: string;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: BatchStatus;
  operatorName: string;
  operatorEmail: string;
  farmName: string;
  createdAt: string;
  operator?: BatchOperator | null;
}

export interface BatchListResponse {
  batches: Batch[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "dispatched"
  | "delivered"
  | "failed"
  | "cancelled";

export type PaymentStatus = "unpaid" | "paid" | "refund_pending";

export interface Order {
  _id: string;
  batchId: string;
  batchTitle: string;
  cropName: string;
  cropCategory?: string;
  image: string;
  harvestDate: string;
  operatorEmail: string;
  farmName: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge: number;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  tranId: string;
  createdAt: string;
}

export type PaymentRecordStatus = "VALID" | "FAILED" | "CANCELLED";

export interface PaymentRecord {
  _id: string;
  orderId: string;
  batchId: string;
  tranId: string;
  valId?: string;
  amount: number;
  currency: string;
  status: PaymentRecordStatus;
  cardType?: string;
  buyerEmail: string;
  buyerName?: string;
  batchTitle?: string;
  operatorEmail: string;
  cropName: string;
  cropCategory?: string;
  createdAt: string;
}

export interface UserSummary {
  id: string;
  name: string;
  email: string;
  image?: string;
  role: Role;
  phone?: string;
  district?: string;
  address?: string;
  farmName?: string;
  isVerified: boolean;
  createdAt?: string;
}

export interface OperatorStats {
  totalBatches: number;
  openBatches: number;
  totalKgOffered: number;
  availableKg: number;
  totalKgSold: number;
  paidOrders: number;
  totalRevenue: number;
  validPayments: number;
}

export interface UserStats {
  totalOrders: number;
  activeOrders: number;
  totalKgPurchased: number;
  totalSpent: number;
}

export interface AdminStats {
  totalUsers: number;
  totalAccounts: number;
  totalOperators: number;
  pendingOperators: number;
  totalBatches: number;
  openBatches: number;
  totalRevenue: number;
  validPayments: number;
  revenueByCategory: Array<{ category: string; revenue: number; payments: number }>;
}

/* ------------------------- Auth token handling ------------------------- */

const TOKEN_STORAGE_KEY = "krishihaat_jwt_token";

let cachedToken: string | null | undefined;
let tokenPromise: Promise<string | null> | null = null;

function readStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function storeToken(token: string | null) {
  cachedToken = token;
  if (typeof window === "undefined") return;
  try {
    if (token) window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // storage may be blocked; memory cache still works for this tab
  }
}

export function clearAuthToken() {
  storeToken(null);
}

/**
 * Drop a cached JWT when the active BetterAuth user changes (logout or a
 * different account signing in on the same browser).
 */
export function syncAuthTokenForUser(email?: string | null) {
  const current = String(email || "").trim().toLowerCase();
  if (!current) {
    clearAuthToken();
    return;
  }
  const token = cachedToken === undefined ? readStoredToken() : cachedToken;
  if (!token) {
    // No known token for a signed-in session yet: allow the next API call to
    // exchange the BetterAuth cookie for a JWT instead of reusing a stale
    // logged-out (null) cache entry.
    cachedToken = undefined;
    return;
  }
  try {
    const payloadPart = token.split(".")[1] || "";
    const normalized = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const decoded = JSON.parse(atob(normalized));
    if (String(decoded?.email || "").toLowerCase() !== current) {
      clearAuthToken();
      cachedToken = undefined;
    }
  } catch {
    clearAuthToken();
    cachedToken = undefined;
  }
}

/**
 * Fetch a JWT from the Express server using the active BetterAuth cookie.
 * The token is cached and attached as `Authorization: Bearer <token>` on
 * every protected API request (Challenge 2).
 */
export async function getAuthToken(forceRefresh = false): Promise<string | null> {
  if (!forceRefresh) {
    if (cachedToken !== undefined) return cachedToken;
    const stored = readStoredToken();
    if (stored) {
      cachedToken = stored;
      return stored;
    }
  }

  if (tokenPromise && !forceRefresh) return tokenPromise;

  tokenPromise = (async () => {
    try {
      // Check the same-origin BetterAuth session first so logged-out visitors
      // don't trigger a 401 from the Express token endpoint.
      if (typeof window !== "undefined") {
        const sessionResponse = await fetch("/api/auth/get-session", {
          credentials: "include",
        }).catch(() => null);
        if (sessionResponse?.ok) {
          const sessionData = await sessionResponse.json().catch(() => null);
          if (!sessionData?.user?.email) {
            storeToken(null);
            return null;
          }
        }
      }

      // Use the same-origin Next.js proxy so the BetterAuth session cookie
      // (scoped to the frontend origin) reaches the Express token endpoint
      // even when the API is deployed on a different origin.
      const response = await fetch("/api/auth/token", {
        method: "GET",
        credentials: "include",
      });
      if (!response.ok) {
        storeToken(null);
        return null;
      }
      const payload = await response.json().catch(() => null);
      const token: string | null = payload?.data?.token || null;
      storeToken(token);
      return token;
    } catch {
      return null;
    } finally {
      tokenPromise = null;
    }
  })();

  return tokenPromise;
}

/** Fetch JSON from the KrishiHaat API and unwrap the `data` field. */
export async function api<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const isAuthTokenCall = path.startsWith("/api/auth/token");

  const doFetch = async (token: string | null) => {
    const headers = new Headers(options.headers);

    if (
      options.body &&
      !(options.body instanceof FormData) &&
      !headers.has("Content-Type")
    ) {
      headers.set("Content-Type", "application/json");
    }
    if (token && !isAuthTokenCall) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    try {
      return await fetch(`${API_URL}${path}`, {
        ...options,
        headers,
        credentials: "include",
      });
    } catch {
      throw new Error(
        "Could not reach the KrishiHaat API. Make sure the backend is running on port 5000."
      );
    }
  };

  let token = isAuthTokenCall ? null : await getAuthToken();
  let response = await doFetch(token);

  // Token expired or missing: refresh from the BetterAuth session once and retry.
  if (response.status === 401 && !isAuthTokenCall) {
    token = await getAuthToken(true);
    if (token) {
      response = await doFetch(token);
    }
  }

  let payload: { success?: boolean; message?: string; data?: T } | null = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new Error(payload?.message || `Request failed (${response.status})`);
  }

  return payload?.data as T;
}

/* ----------------------------- Formatting ----------------------------- */

export const formatBDT = (value: number | string) =>
  `৳${Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

export const formatQty = (value: number | string) =>
  `${Number(value || 0).toLocaleString("en-US", {
    maximumFractionDigits: 2,
  })} kg`;

export const formatNumber = (value: number | string) =>
  Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 2 });

export const formatDate = (value?: string | Date | null, withTime = false) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
};

export const titleCase = (value: string) =>
  String(value || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());

export const shortId = (value?: string | null) =>
  value ? `#${String(value).slice(-6).toUpperCase()}` : "—";

export const getInitials = (name?: string) =>
  String(name || "KH")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "KH";

/** Whole days remaining until harvest date (negative if passed). */
export const daysUntil = (value?: string | Date | null) => {
  if (!value) return 0;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 0;
  date.setHours(23, 59, 59, 999);
  return Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
};

/* --------------------------- Shared styles --------------------------- */

export const ORDER_STATUS_STYLES: Record<string, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  confirmed: "border-sky-200 bg-sky-50 text-sky-700",
  dispatched: "border-violet-200 bg-violet-50 text-violet-700",
  delivered: "border-emerald-200 bg-emerald-50 text-emerald-700",
  failed: "border-red-200 bg-red-50 text-red-600",
  cancelled: "border-red-200 bg-red-50 text-red-600",
};

export const PAYMENT_STATUS_STYLES: Record<string, string> = {
  unpaid: "border-slate-200 bg-slate-50 text-slate-600",
  paid: "border-emerald-200 bg-emerald-50 text-emerald-700",
  refund_pending: "border-orange-200 bg-orange-50 text-orange-700",
};

export const PAYMENT_RECORD_STATUS_STYLES: Record<string, string> = {
  VALID: "border-emerald-200 bg-emerald-50 text-emerald-700",
  FAILED: "border-red-200 bg-red-50 text-red-600",
  CANCELLED: "border-slate-200 bg-slate-100 text-slate-600",
};

export const BATCH_STATUS_STYLES: Record<string, string> = {
  open: "border-emerald-200 bg-emerald-50 text-emerald-700",
  dispatched: "border-sky-200 bg-sky-50 text-sky-700",
  delivered: "border-emerald-200 bg-emerald-50 text-emerald-700",
  cancelled: "border-red-200 bg-red-50 text-red-600",
};

export const inputClass =
  "w-full rounded-xl border border-ink/10 bg-white px-3.5 py-2.5 text-sm text-ink shadow-[0_1px_2px_rgba(16,36,26,0.04)] outline-none transition placeholder:text-ink-soft/50 focus:border-brand/50 focus:ring-4 focus:ring-brand/10 disabled:cursor-not-allowed disabled:bg-ink/[0.03] disabled:text-ink-soft";

export const labelClass =
  "mb-1.5 block text-[11px] font-semibold tracking-[0.12em] text-ink-soft uppercase";

export const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[linear-gradient(120deg,#16a34a_0%,#15803d_45%,#14532d_100%)] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_16px_32px_-16px_rgba(20,83,45,0.9)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_20px_38px_-16px_rgba(20,83,45,0.95)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/25 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0";

export const secondaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-full border border-ink/10 bg-white/70 px-4 py-2.5 text-sm font-medium text-ink transition hover:border-brand/30 hover:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 disabled:cursor-not-allowed disabled:opacity-50";

export const dangerButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:border-red-300 hover:bg-red-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-500/15 disabled:cursor-not-allowed disabled:opacity-50";

export const cardClass =
  "rounded-3xl border border-ink/10 bg-white/85 shadow-[0_18px_45px_-32px_rgba(16,36,26,0.35)] backdrop-blur";
