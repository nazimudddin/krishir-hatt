import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";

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
 * Server-side BetterAuth instance bound to the existing Mongoose connection.
 * Used to verify the incoming BetterAuth session cookie directly against the
 * shared database instead of calling back to the frontend over HTTP.
 */
const getServerAuth = () => {
  const client = mongoose.connection.getClient();
  const cached = globalThis.__krishiHaatExpressAuth;
  if (cached && cached.client === client) {
    return cached.auth;
  }

  const db = client.db(process.env.DB_NAME || "krishi-haat");
  const baseURL = (
    process.env.BETTER_AUTH_URL ||
    process.env.FRONTEND_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, "");

  const auth = betterAuth({
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL,
    database: mongodbAdapter(db, { client }),
  });

  globalThis.__krishiHaatExpressAuth = { client, auth };
  return auth;
};

/**
 * Resolve the BetterAuth session user for the incoming cookie.
 * Verification happens locally (signed cookie + session collection in MongoDB),
 * so it does not depend on the backend being able to reach FRONTEND_URL.
 */
export const getSessionUser = async (req) => {
  const cookie = req.headers.cookie;
  if (!cookie) return null;

  try {
    const auth = getServerAuth();
    const session = await auth.api.getSession({
      headers: new Headers({ cookie }),
    });
    return session?.user || null;
  } catch {
    return null;
  }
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
