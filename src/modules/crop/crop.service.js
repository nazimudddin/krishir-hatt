import { createHttpError, escapeRegex } from "../../utils/helpers.js";
import { Batch } from "../batch/batch.model.js";
import { CROP_CATEGORIES, Crop } from "./crop.model.js";

function parseCategory(category) {
  const raw = String(category || "").trim();
  const match = CROP_CATEGORIES.find(
    (item) => item.toLowerCase() === raw.toLowerCase()
  );
  if (!match) {
    throw createHttpError(
      400,
      `Category must be one of: ${CROP_CATEGORIES.join(", ")}.`
    );
  }
  return match;
}

/** Public: list crops (active only unless all=true). */
export async function listCrops(query = {}) {
  const filter = {};
  if (query.all !== "true" && query.all !== "1") {
    filter.isActive = true;
  }
  if (query.category && query.category !== "all") {
    filter.category = parseCategory(query.category);
  }
  const search = String(query.search || "").trim();
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: regex }, { description: regex }, { season: regex }];
  }
  return Crop.find(filter).sort({ createdAt: -1 }).limit(200).lean();
}

export async function getCropById(id) {
  const crop = await Crop.findById(id).lean();
  if (!crop) throw createHttpError(404, "Crop not found.");
  return crop;
}

function readCropPayload(payload = {}, { partial = false } = {}) {
  const data = {};

  if (payload.name !== undefined || !partial) {
    const name = String(payload.name || "").trim();
    if (!name) throw createHttpError(400, "Crop name is required.");
    data.name = name;
  }
  if (payload.category !== undefined || !partial) {
    data.category = parseCategory(payload.category);
  }
  if (payload.image !== undefined) data.image = String(payload.image || "").trim();
  if (payload.season !== undefined) data.season = String(payload.season || "").trim();
  if (payload.description !== undefined) {
    data.description = String(payload.description || "").trim();
  }
  if (payload.isActive !== undefined) data.isActive = Boolean(payload.isActive);

  return data;
}

export async function createCrop(payload = {}) {
  const data = readCropPayload(payload);
  const existing = await Crop.findOne({ name: data.name });
  if (existing) {
    throw createHttpError(400, "A crop with this name already exists.");
  }
  const crop = await Crop.create({ ...data, createdAt: new Date() });
  return crop.toObject();
}

export async function updateCrop(id, payload = {}) {
  const data = readCropPayload(payload, { partial: true });
  if (Object.keys(data).length === 0) {
    return getCropById(id);
  }

  if (data.name) {
    const duplicate = await Crop.findOne({ name: data.name, _id: { $ne: id } });
    if (duplicate) {
      throw createHttpError(400, "A crop with this name already exists.");
    }
  }

  const crop = await Crop.findByIdAndUpdate(id, { $set: data }, { new: true }).lean();
  if (!crop) throw createHttpError(404, "Crop not found.");
  return crop;
}

export async function deleteCrop(id) {
  const crop = await Crop.findById(id);
  if (!crop) throw createHttpError(404, "Crop not found.");

  const usedByBatch = await Batch.exists({ cropId: crop._id });
  if (usedByBatch) {
    throw createHttpError(
      400,
      "This crop is used by existing batches and cannot be deleted. Make it inactive instead."
    );
  }

  await Crop.deleteOne({ _id: crop._id });
  return crop.toObject();
}

export { CROP_CATEGORIES };
