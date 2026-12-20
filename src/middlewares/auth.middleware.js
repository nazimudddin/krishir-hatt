import jwt from "jsonwebtoken";

import { User } from "../modules/user/user.model.js";
import { createHttpError, normalizeRoleName, publicUser } from "../utils/helpers.js";

const JWT_SECRET =
  process.env.JWT_SECRET || "krishihaat-dev-jwt-secret-change-in-production";

/** Sign a JWT carrying the user's email (used to look up the live user). */
export const signToken = (user) =>
  jwt.sign(
    {
      id: String(user._id || user.id || ""),
      email: String(user.email || "").toLowerCase(),
      role: normalizeRoleName(user.role),
    },
    JWT_SECRET,
    { expiresIn: "7d" }
  );

/**
 * Ask BetterAuth (running inside Next.js) who owns the incoming cookie.
 * Used only by GET /api/auth/token to exchange a BetterAuth session for a JWT.
 */
export const getSessionUser = async (req) => {
  const cookie = req.headers.cookie;
  if (!cookie) return null;

  const frontendUrl = (
    process.env.FRONTEND_URL || "http://localhost:3000"
  ).replace(/\/$/, "");

  const response = await fetch(`${frontendUrl}/api/auth/get-session`, {
    headers: { cookie },
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) return null;
  const data = await response.json().catch(() => null);
  return data?.user || null;
};

/** Extract and verify the Bearer token, then load the live user from MongoDB. */
export const verifyToken = async (req, res, next) => {
  try {
    const header = String(req.headers.authorization || "");
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login first.",
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token. Please login again.",
      });
    }

    const email = String(decoded?.email || "").toLowerCase();
    if (!email) {
      return res.status(401).json({
        success: false,
        message: "Invalid token payload.",
      });
    }

    const user = await User.findOne({ email }).lean();
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Account no longer exists.",
      });
    }

    req.user = publicUser(user);
    req.user.role = normalizeRoleName(user.role);
    next();
  } catch (error) {
    next(error);
  }
};

/** Restrict a route to one or more roles. Use after verifyToken. */
export const verifyRole = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized. Please login first.",
    });
  }

  const role = normalizeRoleName(req.user.role);
  if (!roles.includes(role)) {
    return res.status(403).json({
      success: false,
      message: `Forbidden. Only ${roles.join(" or ")} accounts can do this.`,
    });
  }

  next();
};

export const verifyUser = [verifyToken, verifyRole("user")];
export const verifyOperator = [verifyToken, verifyRole("operator")];
export const verifyAdmin = [verifyToken, verifyRole("admin")];

/** Operators must also be verified by an admin before creating/changing batches. */
export const verifyVerifiedOperator = [
  verifyToken,
  verifyRole("operator"),
  (req, res, next) => {
    if (!req.user.isVerified) {
      return res.status(403).json({
        success: false,
        message:
          "Your operator account is waiting for admin verification. You can create batches once verified.",
      });
    }
    next();
  },
];

export const requireVerifiedOperator = verifyVerifiedOperator;

/** Express error wrapper for thrown helpers. */
export const throwIf = (condition, statusCode, message) => {
  if (condition) throw createHttpError(statusCode, message);
};

export default verifyToken;
