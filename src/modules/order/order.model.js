import mongoose from "mongoose";

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "dispatched",
  "delivered",
  "failed",
  "cancelled",
];

export const PAYMENT_STATUSES = ["unpaid", "paid", "refund_pending"];

/**
 * A buyer's pre-order of N kg from one harvest batch.
 * Snapshot fields are copied from the batch at order time.
 */
const orderSchema = new mongoose.Schema(
  {
    batchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Batch",
      required: true,
      index: true,
    },
    batchTitle: { type: String, default: "" },
    cropName: { type: String, default: "" },
    cropCategory: { type: String, default: "" },
    image: { type: String, default: "" },
    harvestDate: { type: Date, default: null },
    operatorEmail: { type: String, required: true, index: true },
    farmName: { type: String, default: "" },
    buyerId: { type: mongoose.Schema.Types.ObjectId, default: null },
    buyerName: { type: String, default: "" },
    buyerEmail: { type: String, required: true, index: true },
    buyerPhone: { type: String, default: "" },
    deliveryAddress: { type: String, default: "" },
    deliveryDistrict: { type: String, default: "" },
    quantityKg: { type: Number, required: true },
    pricePerKg: { type: Number, required: true },
    deliveryCharge: { type: Number, required: true, default: 0 },
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: "pending",
    },
    paymentStatus: {
      type: String,
      enum: PAYMENT_STATUSES,
      default: "unpaid",
    },
    tranId: { type: String, required: true, index: true },
    createdAt: { type: Date, default: Date.now },
  },
  {
    collection: "orders",
    versionKey: false,
  }
);

export const Order =
  mongoose.models.Order || mongoose.model("Order", orderSchema, "orders");
