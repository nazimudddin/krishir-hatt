import mongoose from "mongoose";

export const BATCH_STATUSES = ["open", "dispatched", "delivered", "cancelled"];

/**
 * One upcoming harvest of one crop offered by a verified operator.
 * `availableKg` goes down only after a validated payment.
 */
const batchSchema = new mongoose.Schema(
  {
    cropId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Crop",
      required: true,
      index: true,
    },
    cropName: { type: String, required: true },
    category: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    district: { type: String, required: true, index: true },
    harvestDate: { type: Date, required: true },
    totalKg: { type: Number, required: true },
    availableKg: { type: Number, required: true },
    pricePerKg: { type: Number, required: true },
    minOrderKg: { type: Number, required: true, default: 1 },
    deliveryCharge: { type: Number, required: true, default: 0 },
    status: {
      type: String,
      enum: BATCH_STATUSES,
      default: "open",
      index: true,
    },
    operatorName: { type: String, default: "" },
    operatorEmail: { type: String, required: true, index: true },
    farmName: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now },
  },
  {
    collection: "batches",
    versionKey: false,
  }
);

export const Batch =
  mongoose.models.Batch || mongoose.model("Batch", batchSchema, "batches");
