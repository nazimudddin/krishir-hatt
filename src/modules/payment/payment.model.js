import mongoose from "mongoose";

export const PAYMENT_RECORD_STATUSES = ["VALID", "FAILED", "CANCELLED"];

/**
 * Every SSLCommerz transaction record (valid, failed or cancelled),
 * linked to its order and batch.
 */
const paymentSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },
    batchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Batch",
      default: null,
    },
    tranId: { type: String, required: true, index: true },
    valId: { type: String, default: "" },
    amount: { type: Number, required: true },
    currency: { type: String, default: "BDT" },
    status: {
      type: String,
      enum: PAYMENT_RECORD_STATUSES,
      required: true,
    },
    cardType: { type: String, default: "" },
    buyerEmail: { type: String, default: "", index: true },
    operatorEmail: { type: String, default: "", index: true },
    cropName: { type: String, default: "" },
    cropCategory: { type: String, default: "" },
    gatewayResponse: { type: mongoose.Schema.Types.Mixed, default: {} },
    createdAt: { type: Date, default: Date.now },
  },
  {
    collection: "payments",
    versionKey: false,
  }
);

// One payment record per transaction per outcome (a failed/cancelled try and
// a later valid one use different tranIds on retry, and repeated callbacks
// for the same tranId must not create duplicate rows).
paymentSchema.index({ tranId: 1, status: 1 }, { unique: true });

export const Payment =
  mongoose.models.Payment ||
  mongoose.model("Payment", paymentSchema, "payments");
