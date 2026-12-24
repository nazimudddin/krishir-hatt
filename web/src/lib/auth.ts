import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import type { Db, MongoClient } from "mongodb";
import { ObjectId } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { getMongoClient } from "./mongodb";

const DB_NAME = process.env.DB_NAME || "krishi-haat";

const allowedSignupRoles = new Set(["user", "operator", "buyer", "farmer"]);

const normalizeSignupRole = (requested: unknown) => {
  const value = String(requested || "user").trim().toLowerCase();
  if (value === "operator" || value === "farmer") return "operator";
  if (value === "user" || value === "buyer") return "user";
  return "user";
};

const trustedOrigins = Array.from(
  new Set(
    [
      process.env.FRONTEND_URL,
      process.env.BETTER_AUTH_URL,
      process.env.NEXT_PUBLIC_AUTH_URL,
      ...(process.env.TRUSTED_ORIGINS || "").split(","),
      ...(process.env.NODE_ENV === "production"
        ? []
        : ["http://localhost:3000", "http://127.0.0.1:3000"]),
    ]
      .map((origin) => String(origin || "").trim().replace(/\/$/, ""))
      .filter(Boolean)
  )
);

const PASSWORD_UPPERCASE_REGEX = /[A-Z]/;
const PASSWORD_LOWERCASE_REGEX = /[a-z]/;

export const validatePasswordPolicy = (password: string): string | null => {
  if (password.length < 6) {
    return "Password must be at least 6 characters long.";
  }
  if (!PASSWORD_UPPERCASE_REGEX.test(password)) {
    return "Password must include at least one uppercase letter.";
  }
  if (!PASSWORD_LOWERCASE_REGEX.test(password)) {
    return "Password must include at least one lowercase letter.";
  }
  return null;
};

const createAuth = (client: MongoClient, db: Db) =>
  betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),

  trustedOrigins,

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret:
        process.env.GOOGLE_SECRET || process.env.GOOGLE_CLIENT_SECRET || "",
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;

      const body = (ctx.body || {}) as Record<string, unknown>;
      const name = String(body.name || "").trim();
      if (!name) {
        throw new APIError("BAD_REQUEST", {
          message: "Full name is required.",
        });
      }

      const password = String(body.password || "");
      const passwordError = validatePasswordPolicy(password);
      if (passwordError) {
        throw new APIError("BAD_REQUEST", {
          message: passwordError,
        });
      }

      return {
        context: {
          ...ctx,
          body: {
            ...body,
            name,
            email: String(body.email || "").trim().toLowerCase(),
            phone: String(body.phone || "").trim(),
            district: String(body.district || "").trim(),
            address: String(body.address || "").trim(),
            farmName: String(body.farmName || "").trim(),
          },
        },
      };
    }),
  },

  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "user",
        input: true,
      },
      phone: {
        type: "string",
        defaultValue: "",
        input: true,
      },
      district: {
        type: "string",
        defaultValue: "",
        input: true,
      },
      address: {
        type: "string",
        defaultValue: "",
        input: true,
      },
      farmName: {
        type: "string",
        defaultValue: "",
        input: true,
      },
      isVerified: {
        type: "boolean",
        defaultValue: false,
        input: false,
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const email = String(user.email || "").trim().toLowerCase();
          const name = String(user.name || "").trim();
          const adminEmail = String(process.env.ADMIN_EMAIL || "")
            .trim()
            .toLowerCase();
          const requestedRole = String(user.role || "user");

          if (!name) {
            throw new APIError("BAD_REQUEST", {
              message: "Full name is required.",
            });
          }

          const signupRole = allowedSignupRoles.has(
            requestedRole.trim().toLowerCase()
          )
            ? normalizeSignupRole(requestedRole)
            : "user";

          const role =
            adminEmail && email === adminEmail ? "admin" : signupRole;

          const farmName =
            String(user.farmName || "").trim() ||
            (role === "operator" ? name : "");

          return {
            data: {
              ...user,
              name,
              email,
              role,
              phone: String(user.phone || "").trim(),
              district: String(user.district || "").trim(),
              address: String(user.address || "").trim(),
              farmName,
              isVerified: false,
            },
          };
        },
      },
      update: {
        // Users may update their name, photo, phone, district, address and farmName
        // but never their role or verification flag.
        before: async (user, ctx) => {
          const sanitized: Record<string, unknown> = {};
          if (typeof user.name === "string") {
            const trimmedName = user.name.trim();
            if (!trimmedName) {
              throw new APIError("BAD_REQUEST", {
                message: "Your name cannot be empty.",
              });
            }
            sanitized.name = trimmedName;
          }
          if (typeof user.image === "string") {
            sanitized.image = user.image.trim();
          }
          if (typeof user.phone === "string") {
            sanitized.phone = user.phone.trim();
          }
          if (typeof user.district === "string") {
            sanitized.district = user.district.trim();
          }
          if (typeof user.address === "string") {
            sanitized.address = user.address.trim();
          }
          if (typeof user.farmName === "string") {
            sanitized.farmName = user.farmName.trim();
          }

          const protectedTouched =
            "role" in user || "isVerified" in user;

          if (!protectedTouched) {
            return Object.keys(sanitized).length ? { data: sanitized } : undefined;
          }

          const sessionUser = ctx?.context?.session?.user as
            | { id?: string; role?: string; isVerified?: boolean }
            | undefined;

          let currentRole = sessionUser?.role;
          let currentVerified = sessionUser?.isVerified;
          if (sessionUser?.id) {
            const idFilter = ObjectId.isValid(sessionUser.id)
              ? {
                  $or: [
                    { _id: new ObjectId(sessionUser.id) },
                    { id: sessionUser.id },
                  ],
                }
              : { id: sessionUser.id };
            const existing = await db
              .collection("user")
              .findOne(idFilter, { projection: { role: 1, isVerified: 1 } });
            if (existing?.role) currentRole = String(existing.role);
            if (existing) currentVerified = Boolean(existing.isVerified);
          }

          if (!currentRole) return false;
          return {
            data: {
              ...sanitized,
              role: currentRole,
              isVerified: Boolean(currentVerified),
            },
          };
        },
      },
    },
  },
});

export type Auth = ReturnType<typeof createAuth>;

type AuthGlobal = typeof globalThis & {
  __krishiHaatAuth?: {
    client: MongoClient;
    auth: Auth;
  };
};

const globalForAuth = globalThis as AuthGlobal;

/**
 * Returns a BetterAuth instance bound to the current shared MongoDB client.
 * If the connection had to be recreated after a failure, the old instance
 * (and its adapter's closed client) is replaced with a fresh one.
 */
export const getAuth = async (): Promise<Auth> => {
  const client = await getMongoClient();
  const cached = globalForAuth.__krishiHaatAuth;
  if (cached && cached.client === client) {
    return cached.auth;
  }

  const db = client.db(DB_NAME);
  const auth = createAuth(client, db);
  globalForAuth.__krishiHaatAuth = { client, auth };
  return auth;
};
