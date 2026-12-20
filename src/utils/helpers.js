import mongoose from "mongoose";

/** Create an Error that the global error handler turns into a JSON response. */
export const createHttpError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

/** Wrap async controllers so rejected promises reach the error middleware. */
export const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

/** Escape special regex characters so user input can be used safely in a RegExp. */
export const escapeRegex = (value = "") =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Round to 2 decimal places (money and kg values). */
export const round2 = (value) =>
  Math.round((Number(value) + Number.EPSILON) * 100) / 100;

/** Validate and convert a value to a MongoDB ObjectId. */
export const toObjectId = (value, label = "id") => {
  const id = String(value || "").trim();
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createHttpError(400, `Invalid ${label}.`);
  }
  return new mongoose.Types.ObjectId(id);
};

/** Convert a MongoDB ObjectId to string, otherwise return null. */
export const idString = (value) => (value ? String(value) : null);

/** Plain user object safe to return through the API. */
export const publicUser = (user) => {
  if (!user) return null;
  const plain = typeof user.toObject === "function" ? user.toObject() : user;
  return {
    id: String(plain._id || plain.id || ""),
    name: plain.name || "",
    email: plain.email || "",
    image: plain.image || "",
    role: plain.role || "user",
    phone: plain.phone || "",
    district: plain.district || "",
    address: plain.address || "",
    farmName: plain.farmName || "",
    isVerified: Boolean(plain.isVerified),
    createdAt: plain.createdAt || null,
  };
};

/** Normalize legacy role names so old accounts keep working. */
export const normalizeRoleName = (role) => {
  const value = String(role || "").trim().toLowerCase();
  if (value === "buyer") return "user";
  if (value === "farmer") return "operator";
  if (["user", "operator", "admin"].includes(value)) return value;
  return "user";
};
