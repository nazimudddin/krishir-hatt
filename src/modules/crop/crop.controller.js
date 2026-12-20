import { asyncHandler } from "../../utils/helpers.js";
import * as cropService from "./crop.service.js";

/** GET /api/crops */
export const listCrops = asyncHandler(async (req, res) => {
  const crops = await cropService.listCrops(req.query);
  res.json({ success: true, data: crops });
});

/** GET /api/crops/:id */
export const getCrop = asyncHandler(async (req, res) => {
  const crop = await cropService.getCropById(req.params.id);
  res.json({ success: true, data: crop });
});

/** POST /api/crops (admin) */
export const createCrop = asyncHandler(async (req, res) => {
  const crop = await cropService.createCrop(req.body);
  res.status(201).json({
    success: true,
    message: "Crop created successfully.",
    data: crop,
  });
});

/** PATCH /api/crops/:id (admin) */
export const updateCrop = asyncHandler(async (req, res) => {
  const crop = await cropService.updateCrop(req.params.id, req.body);
  res.json({ success: true, message: "Crop updated successfully.", data: crop });
});

/** DELETE /api/crops/:id (admin) */
export const deleteCrop = asyncHandler(async (req, res) => {
  const crop = await cropService.deleteCrop(req.params.id);
  res.json({ success: true, message: "Crop deleted successfully.", data: crop });
});
