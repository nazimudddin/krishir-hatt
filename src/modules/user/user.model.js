import mongoose from "mongoose";

export const USER_ROLES = ["user", "operator", "admin"];

/**
 * Mirrors BetterAuth's `user` collection. BetterAuth owns account creation
 * (email/password + Google); this Mongoose model is used for role checks,
 * operator verification and admin user management.
 */
const userSchema = new mongoose.Schema(
  {
    // BetterAuth's MongoDB adapter stores _id (and account.userId) as ObjectId.
    name: { type: String, default: "" },
    email: { type: String, required: true, index: true },
    emailVerified: { type: Boolean, default: false },
    image: { type: String, default: "" },
    role: { type: String, default: "user", enum: USER_ROLES },
    phone: { type: String, default: "" },
    district: { type: String, default: "" },
    address: { type: String, default: "" },
    farmName: { type: String, default: "" },
    isVerified: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  {
    collection: "user",
    strict: false,
    versionKey: false,
  }
);

export const User =
  mongoose.models.User || mongoose.model("User", userSchema, "user");
