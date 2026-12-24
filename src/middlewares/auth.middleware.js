import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";

import { User } from "../modules/user/user.model.js";
import { createHttpError, normalizeRoleName, publicUser } from "../utils/helpers.js";

const JWT_SECRET =
  process.env.JWT_SECRET || "krishihaat-dev-jwt-secret-change-in-production";

const DB_NAME = (process.env.DB_NAME || "krishi-haat").trim() || "krishi-haat";
const DEFAULT_DEV_FRONTEND_URL = "http://localhost:3000";
const LOCAL_HOSTNAMES = new Set(["localhost", "127.0.0.1", "::1"]);

/** Thrown when server-side auth cannot be configured safely. */
export class AuthConfigurationError extends Error {
  constructor(message) {
    super(message);
    this.name = "AuthConfigurationError";
    this.statusCode = 500;
  }
}

const normalizeOrigin = (value) => String(value || "").trim().replace(/\/+$/, "");

const isLocalOrigin = (value) => {
  try {
    const hostname = new URL(value).hostname.toLowerCase();
    return LOCAL_HOSTNAMES.has(hostname) || hostname.startsWith("127.");
  } catch {
    return false;
  }
};

/**
 * Resolve the BetterAuth origin and cookie security mode.
 *
 * BetterAuth names the session cookie with a `__Secure-` prefix whenever
 * secure cookies are enabled, and the HTTPS Vercel frontend does exactly that
 * in production. The Express server must agree with it, so production always
 * enables secure cookies even if BETTER_AUTH_URL is still a stale localhost
 * value. Local development keeps normal HTTP cookies.
 */
export const resolveBetterAuthConfig = () => {
  const isProduction = process.env.NODE_ENV === "production";
  const configuredOrigins = [
    normalizeOrigin(process.env.BETTER_AUTH_URL),
    normalizeOrigin(process.env.FRONTEND_URL),
  ].filter(Boolean);

  let baseURL = configuredOrigins[0] || DEFAULT_DEV_FRONTEND_URL;

  if (isProduction) {
    const publicHttpsOrigin = configuredOrigins.find(
      (origin) => origin.startsWith("https://") && !isLocalOrigin(origin)
    );

    if (publicHttpsOrigin) {
      baseURL = publicHttpsOrigin;
    } else {
      console.warn(
        "[auth] BETTER_AUTH_URL/FRONTEND_URL is not a public HTTPS origin in production. Set BETTER_AUTH_URL to the deployed frontend origin. Using secure cookies to match the HTTPS frontend."
      );
    }
  }

  return {
    baseURL,
    useSecureCookies: isProduction || baseURL.startsWith("https://"),
  };
};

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
  const client = mongoose.connection.getClient?.();
  if (!client) {
    throw new AuthConfigurationError(
      "MongoDB connection is not ready for authentication."
    );
  }

  const secret = String(process.env.BETTER_AUTH_SECRET || "").trim();
  if (!secret) {
    throw new AuthConfigurationError(
      "BETTER_AUTH_SECRET is not configured on the server."
    );
  }

  const { baseURL, useSecureCookies } = resolveBetterAuthConfig();

  const cached = globalThis.__krishiHaatExpressAuth;
  if (
    cached &&
    cached.client === client &&
    cached.baseURL === baseURL &&
    cached.useSecureCookies === useSecureCookies
  ) {
    return cached.auth;
  }

  const db = client.db(DB_NAME);

  const auth = betterAuth({
    secret,
    baseURL,
    advanced: { useSecureCookies },
    database: mongodbAdapter(db, { client }),
  });

  globalThis.__krishiHaatExpressAuth = {
    client,
    auth,
    baseURL,
    useSecureCookies,
  };
  return auth;
};

/**
 * Resolve the BetterAuth session user for the incoming cookie.
 * Verification happens locally (signed cookie + session collection in MongoDB),
 * so it does not depend on the backend being able to reach FRONTEND_URL.
 * Invalid or missing sessions resolve to null; configuration/verification
 * failures are thrown so they are not reported as "Please login first."
 */
export const getSessionUser = async (req) => {
  const cookie = req?.headers?.cookie;
  if (!cookie) return null;

  const auth = getServerAuth();

  try {
    const session = await auth.api.getSession({
      headers: new Headers({ cookie }),
    });
    return session?.user || null;
  } catch (error) {
    console.error(
      "[auth] Failed to resolve BetterAuth session:",
      error?.name || "Error",
      error?.message || "Unknown error"
    );
    throw error;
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
