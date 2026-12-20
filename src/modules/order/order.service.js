import crypto from "node:crypto";

import {
  createHttpError,
  round2,
  toObjectId,
} from "../../utils/helpers.js";
import { Batch } from "../batch/batch.model.js";
import { isHarvestClosed } from "../batch/batch.service.js";
import { Payment } from "../payment/payment.model.js";
import { Order } from "./order.model.js";

function generateTranId() {
  return `KH-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

/** Buyer: create a pending, unpaid pre-order after validating every rule. */
export async function createOrder(user, payload = {}) {
  const batchId = toObjectId(payload.batchId, "batch id");
  const batch = await Batch.findById(batchId).lean();
  if (!batch) throw createHttpError(404, "Batch not found.");

  if (batch.status !== "open") {
    throw createHttpError(400, "This harvest batch is not open for orders.");
  }
  if (isHarvestClosed(batch.harvestDate)) {
    throw createHttpError(400, "Orders for this batch have closed.");
  }
  if (batch.availableKg <= 0) {
    throw createHttpError(400, "This batch is sold out.");
  }

  const quantityKg = Number(payload.quantityKg ?? payload.quantity);
  if (!Number.isFinite(quantityKg) || !Number.isInteger(quantityKg)) {
    throw createHttpError(400, "Quantity must be a whole number of kg.");
  }
  if (quantityKg < batch.minOrderKg) {
    throw createHttpError(
      400,
      `Minimum order for this batch is ${batch.minOrderKg} kg.`
    );
  }
  if (quantityKg > batch.availableKg) {
    throw createHttpError(
      400,
      `Only ${batch.availableKg} kg is available in this batch.`
    );
  }

  const buyerPhone = String(payload.buyerPhone || payload.phone || "").trim();
  const deliveryAddress = String(payload.deliveryAddress || "").trim();
  const deliveryDistrict = String(payload.deliveryDistrict || "").trim();

  if (!buyerPhone) throw createHttpError(400, "Phone number is required.");
  if (!deliveryDistrict) {
    throw createHttpError(400, "Delivery district is required.");
  }
  if (!deliveryAddress) {
    throw createHttpError(400, "Delivery address is required.");
  }

  const totalAmount = round2(
    quantityKg * Number(batch.pricePerKg) + Number(batch.deliveryCharge || 0)
  );

  const order = await Order.create({
    batchId: batch._id,
    batchTitle: batch.title,
    cropName: batch.cropName,
    cropCategory: batch.category,
    image: batch.image || "",
    harvestDate: batch.harvestDate,
    operatorEmail: batch.operatorEmail,
    farmName: batch.farmName || "",
    buyerId: user.id ? toObjectId(user.id, "buyer id") : null,
    buyerName: user.name || "",
    buyerEmail: String(user.email).toLowerCase(),
    buyerPhone,
    deliveryAddress,
    deliveryDistrict,
    quantityKg,
    pricePerKg: batch.pricePerKg,
    deliveryCharge: batch.deliveryCharge || 0,
    totalAmount,
    status: "pending",
    paymentStatus: "unpaid",
    tranId: generateTranId(),
    createdAt: new Date(),
  });

  return order.toObject();
}

/** Buyer: only their own orders. */
export async function listMyOrders(userEmail) {
  return Order.find({ buyerEmail: String(userEmail).toLowerCase() })
    .sort({ createdAt: -1 })
    .lean();
}

/** Buyer: find one of their orders by transaction id (payment result pages). */
export async function getMyOrderByTranId(userEmail, tranId) {
  const order = await Order.findOne({
    tranId: String(tranId || ""),
    buyerEmail: String(userEmail).toLowerCase(),
  }).lean();
  if (!order) throw createHttpError(404, "Order not found.");
  return order;
}

/** Buyer overview stats (aggregation). */
export async function getUserStats(userEmail) {
  const email = String(userEmail || "").toLowerCase();

  const [orderAgg, spendAgg] = await Promise.all([
    Order.aggregate([
      { $match: { buyerEmail: email } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          activeOrders: {
            $sum: {
              $cond: [{ $in: ["$status", ["confirmed", "dispatched"]] }, 1, 0],
            },
          },
          totalKgPurchased: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$paymentStatus", "paid"] },
                    { $in: ["$status", ["confirmed", "dispatched", "delivered"]] },
                  ],
                },
                "$quantityKg",
                0,
              ],
            },
          },
        },
      },
    ]),
    Payment.aggregate([
      { $match: { buyerEmail: email, status: "VALID" } },
      { $group: { _id: null, totalSpent: { $sum: "$amount" } } },
    ]),
  ]);

  const orders = orderAgg[0] || {
    totalOrders: 0,
    activeOrders: 0,
    totalKgPurchased: 0,
  };
  const spending = spendAgg[0] || { totalSpent: 0 };

  return {
    totalOrders: orders.totalOrders || 0,
    activeOrders: orders.activeOrders || 0,
    totalKgPurchased: orders.totalKgPurchased || 0,
    totalSpent: spending.totalSpent || 0,
  };
}
