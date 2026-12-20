import {
  createHttpError,
  escapeRegex,
  round2,
  toObjectId,
} from "../../utils/helpers.js";
import { Crop } from "../crop/crop.model.js";
import { Order } from "../order/order.model.js";
import { User } from "../user/user.model.js";
import { Batch } from "./batch.model.js";

const endOfDay = (date) => {
  const copy = new Date(date);
  copy.setHours(23, 59, 59, 999);
  return copy;
};

export const isHarvestClosed = (harvestDate) =>
  endOfDay(harvestDate).getTime() < Date.now();

async function getOperatorSummary(operatorEmail) {
  if (!operatorEmail) return null;
  const operator = await User.findOne({
    email: String(operatorEmail).toLowerCase(),
  }).lean();
  if (!operator) return null;
  return {
    name: operator.name || "",
    email: operator.email || "",
    farmName: operator.farmName || "",
    phone: operator.phone || "",
    district: operator.district || "",
  };
}

/**
 * Public: browse open harvest batches with server-side search, filter,
 * sort and pagination (Challenge 1 & 3).
 */
export async function listBatches(query = {}) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 9));

  const filter = { status: "open" };

  if (query.availableOnly === "true" || query.availableOnly === "1") {
    filter.availableKg = { $gt: 0 };
  }

  if (query.category && query.category !== "all") {
    filter.category = new RegExp(
      `^${escapeRegex(String(query.category).trim())}$`,
      "i"
    );
  }

  if (query.district && query.district !== "all") {
    filter.district = new RegExp(
      `^${escapeRegex(String(query.district).trim())}$`,
      "i"
    );
  }

  const search = String(query.search || "").trim();
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ title: regex }, { cropName: regex }];
  }

  const sortKey = String(query.sort || "latest").toLowerCase();
  const sortMap = {
    "price-asc": { pricePerKg: 1, createdAt: -1 },
    "price-desc": { pricePerKg: -1, createdAt: -1 },
    harvest: { harvestDate: 1, createdAt: -1 },
    "harvest-asc": { harvestDate: 1, createdAt: -1 },
    "harvest-soon": { harvestDate: 1, createdAt: -1 },
    latest: { createdAt: -1 },
    newest: { createdAt: -1 },
  };
  const sortBy = sortMap[sortKey] || sortMap.latest;

  const [batches, total] = await Promise.all([
    Batch.find(filter)
      .sort(sortBy)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Batch.countDocuments(filter),
  ]);

  return {
    batches,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

/** Operator: list only their own batches. */
export async function listMyBatches(operatorEmail) {
  return Batch.find({ operatorEmail: String(operatorEmail).toLowerCase() })
    .sort({ createdAt: -1 })
    .lean();
}

/** Public: get one batch with operator summary. */
export async function getBatchById(id) {
  const batch = await Batch.findById(id).lean();
  if (!batch) throw createHttpError(404, "Batch not found.");

  const operator = await getOperatorSummary(batch.operatorEmail);
  return {
    ...batch,
    operator: operator || {
      name: batch.operatorName || "",
      email: batch.operatorEmail || "",
      farmName: batch.farmName || "",
      phone: "",
      district: batch.district || "",
    },
  };
}

function validatePositiveNumber(value, label) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) {
    throw createHttpError(400, `${label} must be a positive number.`);
  }
  return num;
}

/** Verified operator: create a harvest batch from an active crop. */
export async function createBatch(user, payload = {}) {
  const cropId = toObjectId(payload.cropId, "crop id");
  const crop = await Crop.findById(cropId).lean();
  if (!crop) throw createHttpError(404, "Crop not found.");
  if (!crop.isActive) {
    throw createHttpError(400, "This crop is inactive and cannot be used for new batches.");
  }

  const title = String(payload.title || "").trim();
  const district = String(payload.district || "").trim();
  if (!title) throw createHttpError(400, "Batch title is required.");
  if (!district) throw createHttpError(400, "District is required.");

  const harvestDate = new Date(payload.harvestDate);
  if (!payload.harvestDate || Number.isNaN(harvestDate.getTime())) {
    throw createHttpError(400, "A valid harvest date is required.");
  }
  if (harvestDate.getTime() <= Date.now()) {
    throw createHttpError(400, "Harvest date must be a future date.");
  }

  const totalKg = validatePositiveNumber(payload.totalKg, "Total kg");
  if (!Number.isInteger(totalKg)) {
    throw createHttpError(400, "Total kg must be a whole number.");
  }
  const pricePerKg = validatePositiveNumber(payload.pricePerKg, "Price per kg");
  const minOrderKg = validatePositiveNumber(
    payload.minOrderKg ?? 1,
    "Minimum order (kg)"
  );
  if (!Number.isInteger(minOrderKg)) {
    throw createHttpError(400, "Minimum order must be a whole number.");
  }
  if (minOrderKg > totalKg) {
    throw createHttpError(400, "Minimum order cannot exceed the total kg.");
  }
  const deliveryCharge = Number(payload.deliveryCharge ?? 0);
  if (!Number.isFinite(deliveryCharge) || deliveryCharge < 0) {
    throw createHttpError(400, "Delivery charge cannot be negative.");
  }

  const batch = await Batch.create({
    cropId: crop._id,
    cropName: crop.name,
    category: crop.category,
    title,
    description: String(payload.description || "").trim(),
    image: String(payload.image || crop.image || "").trim(),
    district,
    harvestDate,
    totalKg,
    availableKg: totalKg,
    pricePerKg,
    minOrderKg,
    deliveryCharge: round2(deliveryCharge),
    status: "open",
    operatorName: user.name || "",
    operatorEmail: String(user.email).toLowerCase(),
    farmName: user.farmName || user.name || "",
    createdAt: new Date(),
  });

  return batch.toObject();
}

/** Verified operator: edit own batch while it is still open. */
export async function updateBatch(id, user, payload = {}) {
  const batch = await Batch.findById(id);
  if (!batch) throw createHttpError(404, "Batch not found.");
  if (batch.operatorEmail !== String(user.email).toLowerCase()) {
    throw createHttpError(403, "You can only edit your own batches.");
  }
  if (batch.status !== "open") {
    throw createHttpError(400, "Only open batches can be edited.");
  }

  const updates = {};

  if (payload.cropId !== undefined) {
    const crop = await Crop.findById(toObjectId(payload.cropId, "crop id")).lean();
    if (!crop) throw createHttpError(404, "Crop not found.");
    if (!crop.isActive) {
      throw createHttpError(400, "This crop is inactive and cannot be used.");
    }
    updates.cropId = crop._id;
    updates.cropName = crop.name;
    updates.category = crop.category;
  }

  if (payload.title !== undefined) {
    const title = String(payload.title).trim();
    if (!title) throw createHttpError(400, "Batch title cannot be empty.");
    updates.title = title;
  }
  if (payload.description !== undefined) {
    updates.description = String(payload.description).trim();
  }
  if (payload.image !== undefined) {
    updates.image = String(payload.image).trim();
  }
  if (payload.district !== undefined) {
    const district = String(payload.district).trim();
    if (!district) throw createHttpError(400, "District cannot be empty.");
    updates.district = district;
  }
  if (payload.harvestDate !== undefined) {
    const harvestDate = new Date(payload.harvestDate);
    if (Number.isNaN(harvestDate.getTime())) {
      throw createHttpError(400, "Invalid harvest date.");
    }
    updates.harvestDate = harvestDate;
  }
  if (payload.totalKg !== undefined) {
    const totalKg = validatePositiveNumber(payload.totalKg, "Total kg");
    if (!Number.isInteger(totalKg)) {
      throw createHttpError(400, "Total kg must be a whole number.");
    }
    const soldKg = round2(Number(batch.totalKg) - Number(batch.availableKg));
    if (totalKg < soldKg) {
      throw createHttpError(
        400,
        `Total kg cannot be lower than the already sold quantity (${soldKg} kg).`
      );
    }
    updates.totalKg = totalKg;
    updates.availableKg = round2(totalKg - soldKg);
  }
  if (payload.pricePerKg !== undefined) {
    updates.pricePerKg = validatePositiveNumber(payload.pricePerKg, "Price per kg");
  }
  if (payload.minOrderKg !== undefined) {
    const minOrderKg = validatePositiveNumber(payload.minOrderKg, "Minimum order (kg)");
    if (!Number.isInteger(minOrderKg)) {
      throw createHttpError(400, "Minimum order must be a whole number.");
    }
    updates.minOrderKg = minOrderKg;
  }
  if (payload.deliveryCharge !== undefined) {
    const deliveryCharge = Number(payload.deliveryCharge);
    if (!Number.isFinite(deliveryCharge) || deliveryCharge < 0) {
      throw createHttpError(400, "Delivery charge cannot be negative.");
    }
    updates.deliveryCharge = round2(deliveryCharge);
  }

  const resultingTotal = updates.totalKg ?? batch.totalKg;
  const resultingMin = updates.minOrderKg ?? batch.minOrderKg;
  if (resultingMin > resultingTotal) {
    throw createHttpError(400, "Minimum order cannot exceed the total kg.");
  }

  const saved = await Batch.findByIdAndUpdate(
    id,
    { $set: updates },
    { new: true }
  ).lean();
  return saved;
}

/** Verified operator: delete own batch only when it has no confirmed orders. */
export async function deleteBatch(id, user) {
  const batch = await Batch.findById(id);
  if (!batch) throw createHttpError(404, "Batch not found.");
  if (batch.operatorEmail !== String(user.email).toLowerCase()) {
    throw createHttpError(403, "You can only delete your own batches.");
  }

  const hasConfirmedOrders = await Order.exists({
    batchId: batch._id,
    status: { $in: ["confirmed", "dispatched", "delivered"] },
  });
  if (hasConfirmedOrders) {
    throw createHttpError(
      400,
      "This batch has confirmed orders and cannot be deleted."
    );
  }

  await Batch.deleteOne({ _id: batch._id });
  return batch.toObject();
}

/** Verified operator: move batch status following the assignment rules. */
export async function changeBatchStatus(id, user, nextStatus) {
  const batch = await Batch.findById(id);
  if (!batch) throw createHttpError(404, "Batch not found.");
  if (batch.operatorEmail !== String(user.email).toLowerCase()) {
    throw createHttpError(403, "You can only update your own batches.");
  }

  const current = batch.status;
  const target = String(nextStatus || "").toLowerCase();
  const allowed =
    (current === "open" && (target === "dispatched" || target === "cancelled")) ||
    (current === "dispatched" && target === "delivered");

  if (!allowed) {
    throw createHttpError(
      400,
      `Cannot change batch status from "${current}" to "${target}".`
    );
  }

  batch.status = target;
  await batch.save();

  if (target === "dispatched") {
    await Order.updateMany(
      { batchId: batch._id, status: "confirmed" },
      { $set: { status: "dispatched" } }
    );
  } else if (target === "delivered") {
    await Order.updateMany(
      { batchId: batch._id, status: "dispatched" },
      { $set: { status: "delivered" } }
    );
  } else if (target === "cancelled") {
    await Order.updateMany(
      { batchId: batch._id, status: "confirmed" },
      { $set: { status: "cancelled", paymentStatus: "refund_pending" } }
    );
    await Order.updateMany(
      { batchId: batch._id, status: "pending" },
      { $set: { status: "cancelled" } }
    );
  }

  return batch.toObject();
}

/** Verified operator: buyer list for one of their batches. */
export async function getBatchOrders(id, user) {
  const batch = await Batch.findById(id).lean();
  if (!batch) throw createHttpError(404, "Batch not found.");
  if (batch.operatorEmail !== String(user.email).toLowerCase()) {
    throw createHttpError(403, "You can only view orders for your own batches.");
  }

  const orders = await Order.find({ batchId: batch._id })
    .sort({ createdAt: -1 })
    .lean();

  return { batch, orders };
}
