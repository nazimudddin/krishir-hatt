import { Batch } from "../batch/batch.model.js";
import { Payment } from "../payment/payment.model.js";
import { Order } from "../order/order.model.js";
import { createHttpError, normalizeRoleName, publicUser } from "../../utils/helpers.js";
import { USER_ROLES, User } from "./user.model.js";

export async function listUsers(roleFilter) {
  const filter = {};
  if (roleFilter && roleFilter !== "all") {
    const role = normalizeRoleName(roleFilter);
    filter.role = { $in: [role, role === "user" ? "buyer" : "farmer"] };
  }

  const users = await User.find(filter).sort({ createdAt: -1 }).lean();
  return users.map((user) => ({
    ...publicUser(user),
    role: normalizeRoleName(user.role),
  }));
}

export async function setOperatorVerification(userId, isVerified) {
  const user = await User.findById(userId);
  if (!user) {
    throw createHttpError(404, "User not found.");
  }

  const role = normalizeRoleName(user.role);
  if (role !== "operator") {
    throw createHttpError(400, "Only operator accounts can be verified.");
  }

  user.role = "operator";
  user.isVerified = Boolean(isVerified);
  user.updatedAt = new Date();
  await user.save();

  return publicUser(user);
}

export async function listAllBatchesAdmin(statusFilter) {
  const filter = {};
  if (statusFilter && statusFilter !== "all") {
    if (!["open", "dispatched", "delivered", "cancelled"].includes(statusFilter)) {
      throw createHttpError(400, "Invalid batch status filter.");
    }
    filter.status = statusFilter;
  }

  return Batch.find(filter).sort({ createdAt: -1 }).limit(500).lean();
}

export async function listAllPaymentsAdmin(statusFilter) {
  const filter = {};
  if (statusFilter && statusFilter !== "all") {
    const status = String(statusFilter).toUpperCase();
    if (!["VALID", "FAILED", "CANCELLED"].includes(status)) {
      throw createHttpError(400, "Invalid payment status filter.");
    }
    filter.status = status;
  }

  const payments = await Payment.find(filter).sort({ createdAt: -1 }).limit(500).lean();

  const orders = await Order.find({
    _id: { $in: payments.map((p) => p.orderId).filter(Boolean) },
  })
    .select({ buyerName: 1, buyerEmail: 1, batchTitle: 1 })
    .lean();
  const orderMap = new Map(orders.map((o) => [String(o._id), o]));

  return payments.map((payment) => ({
    ...payment,
    buyerName: orderMap.get(String(payment.orderId))?.buyerName || "",
    batchTitle:
      orderMap.get(String(payment.orderId))?.batchTitle || payment.cropName || "",
  }));
}

/** Admin overview stats built with MongoDB aggregation pipelines. */
export async function getAdminStats() {
  const [userAgg, batchAgg, revenueAgg, categoryAgg] = await Promise.all([
    User.aggregate([
      {
        $match: {
          role: { $in: ["user", "buyer", "operator", "farmer"] },
        },
      },
      {
        $group: {
          _id: null,
          totalUsers: {
            $sum: { $cond: [{ $in: ["$role", ["user", "buyer"]] }, 1, 0] },
          },
          totalOperators: {
            $sum: { $cond: [{ $in: ["$role", ["operator", "farmer"]] }, 1, 0] },
          },
          pendingOperators: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $in: ["$role", ["operator", "farmer"]] },
                    { $ne: ["$isVerified", true] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          totalAccounts: { $sum: 1 },
        },
      },
    ]),
    Batch.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Payment.aggregate([
      { $match: { status: "VALID" } },
      { $group: { _id: null, totalRevenue: { $sum: "$amount" }, validPayments: { $sum: 1 } } },
    ]),
    Payment.aggregate([
      { $match: { status: "VALID" } },
      {
        $group: {
          _id: { $ifNull: ["$cropCategory", "Other"] },
          revenue: { $sum: "$amount" },
          payments: { $sum: 1 },
        },
      },
      { $sort: { revenue: -1 } },
    ]),
  ]);

  const users = userAgg[0] || {
    totalUsers: 0,
    totalOperators: 0,
    pendingOperators: 0,
    totalAccounts: 0,
  };
  const totalBatches = batchAgg.reduce((sum, row) => sum + row.count, 0);
  const revenue = revenueAgg[0] || { totalRevenue: 0, validPayments: 0 };

  return {
    totalUsers: users.totalUsers || 0,
    totalAccounts: users.totalAccounts || 0,
    totalOperators: users.totalOperators || 0,
    pendingOperators: users.pendingOperators || 0,
    totalBatches,
    openBatches: batchAgg.find((row) => row._id === "open")?.count || 0,
    totalRevenue: revenue.totalRevenue || 0,
    validPayments: revenue.validPayments || 0,
    revenueByCategory: categoryAgg.map((row) => ({
      category: row._id || "Other",
      revenue: row.revenue,
      payments: row.payments,
    })),
  };
}

/** Operator overview stats built with MongoDB aggregation pipelines. */
export async function getOperatorStats(operatorEmail) {
  const email = String(operatorEmail || "").toLowerCase();

  const [batchAgg, orderAgg, revenueAgg] = await Promise.all([
    Batch.aggregate([
      { $match: { operatorEmail: email } },
      {
        $group: {
          _id: null,
          totalBatches: { $sum: 1 },
          openBatches: {
            $sum: { $cond: [{ $eq: ["$status", "open"] }, 1, 0] },
          },
          totalKgOffered: { $sum: "$totalKg" },
          availableKg: { $sum: "$availableKg" },
        },
      },
    ]),
    Order.aggregate([
      {
        $match: {
          operatorEmail: email,
          paymentStatus: "paid",
          status: { $in: ["confirmed", "dispatched", "delivered"] },
        },
      },
      {
        $group: {
          _id: null,
          paidOrders: { $sum: 1 },
          totalKgSold: { $sum: "$quantityKg" },
        },
      },
    ]),
    Payment.aggregate([
      { $match: { operatorEmail: email, status: "VALID" } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$amount" },
          validPayments: { $sum: 1 },
        },
      },
    ]),
  ]);

  const batches = batchAgg[0] || {
    totalBatches: 0,
    openBatches: 0,
    totalKgOffered: 0,
    availableKg: 0,
  };
  const orders = orderAgg[0] || { paidOrders: 0, totalKgSold: 0 };
  const revenue = revenueAgg[0] || { totalRevenue: 0, validPayments: 0 };

  return {
    totalBatches: batches.totalBatches || 0,
    openBatches: batches.openBatches || 0,
    totalKgOffered: batches.totalKgOffered || 0,
    availableKg: batches.availableKg || 0,
    totalKgSold: orders.totalKgSold || 0,
    paidOrders: orders.paidOrders || 0,
    totalRevenue: revenue.totalRevenue || 0,
    validPayments: revenue.validPayments || 0,
  };
}

export { USER_ROLES };
