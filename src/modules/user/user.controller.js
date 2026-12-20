import { asyncHandler, normalizeRoleName, publicUser } from "../../utils/helpers.js";
import { User } from "./user.model.js";
import { signToken } from "../../middlewares/auth.middleware.js";
import * as userService from "./user.service.js";

/** GET /api/auth/token - exchange the BetterAuth session cookie for a JWT. */
export const issueToken = asyncHandler(async (req, res) => {
  const cookie = req.headers.cookie;
  if (!cookie) {
    return res.status(401).json({ success: false, message: "Please login first." });
  }

  const frontendUrl = (
    process.env.FRONTEND_URL || "http://localhost:3000"
  ).replace(/\/$/, "");

  const response = await fetch(`${frontendUrl}/api/auth/get-session`, {
    headers: { cookie },
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    return res.status(401).json({ success: false, message: "Please login first." });
  }

  const sessionData = await response.json().catch(() => null);
  const sessionUser = sessionData?.user;
  const email = String(sessionUser?.email || "").toLowerCase();

  if (!email) {
    return res.status(401).json({ success: false, message: "Please login first." });
  }

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(401).json({ success: false, message: "Account not found." });
  }

  const role = normalizeRoleName(user.role);
  const token = signToken({ ...user.toObject(), role });

  res.json({
    success: true,
    data: {
      token,
      user: { ...publicUser(user), role },
    },
  });
});

/** GET /api/admin/users */
export const listUsers = asyncHandler(async (req, res) => {
  const users = await userService.listUsers(req.query.role);
  res.json({ success: true, data: users });
});

/** PATCH /api/admin/users/:id/verify */
export const verifyOperatorAccount = asyncHandler(async (req, res) => {
  const user = await userService.setOperatorVerification(
    req.params.id,
    req.body?.isVerified
  );
  res.json({
    success: true,
    message: user.isVerified
      ? "Operator verified successfully."
      : "Operator verification removed.",
    data: user,
  });
});

/** GET /api/admin/batches */
export const listAdminBatches = asyncHandler(async (req, res) => {
  const batches = await userService.listAllBatchesAdmin(req.query.status);
  res.json({ success: true, data: batches });
});

/** GET /api/admin/payments */
export const listAdminPayments = asyncHandler(async (req, res) => {
  const payments = await userService.listAllPaymentsAdmin(req.query.status);
  res.json({ success: true, data: payments });
});

/** GET /api/admin/stats */
export const getAdminStats = asyncHandler(async (req, res) => {
  const stats = await userService.getAdminStats();
  res.json({ success: true, data: stats });
});

/** GET /api/operator/stats */
export const getOperatorStats = asyncHandler(async (req, res) => {
  const stats = await userService.getOperatorStats(req.user.email);
  res.json({ success: true, data: stats });
});
