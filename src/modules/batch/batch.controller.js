import { asyncHandler } from "../../utils/helpers.js";
import * as batchService from "./batch.service.js";

/** GET /api/batches */
export const listBatches = asyncHandler(async (req, res) => {
  const data = await batchService.listBatches(req.query);
  res.json({ success: true, ...data, data });
});

/** GET /api/batches/my (operator) */
export const listMyBatches = asyncHandler(async (req, res) => {
  const batches = await batchService.listMyBatches(req.user.email);
  res.json({ success: true, data: batches });
});

/** GET /api/batches/:id */
export const getBatch = asyncHandler(async (req, res) => {
  const batch = await batchService.getBatchById(req.params.id);
  res.json({ success: true, data: batch });
});

/** POST /api/batches (verified operator) */
export const createBatch = asyncHandler(async (req, res) => {
  const batch = await batchService.createBatch(req.user, req.body);
  res.status(201).json({
    success: true,
    message: "Batch created successfully.",
    data: batch,
  });
});

/** PATCH /api/batches/:id (verified operator) */
export const updateBatch = asyncHandler(async (req, res) => {
  const batch = await batchService.updateBatch(req.params.id, req.user, req.body);
  res.json({ success: true, message: "Batch updated successfully.", data: batch });
});

/** DELETE /api/batches/:id (verified operator) */
export const deleteBatch = asyncHandler(async (req, res) => {
  const batch = await batchService.deleteBatch(req.params.id, req.user);
  res.json({ success: true, message: "Batch deleted successfully.", data: batch });
});

/** PATCH /api/batches/:id/status (verified operator) */
export const changeBatchStatus = asyncHandler(async (req, res) => {
  const batch = await batchService.changeBatchStatus(
    req.params.id,
    req.user,
    req.body?.status
  );
  res.json({
    success: true,
    message: `Batch marked as ${batch.status}.`,
    data: batch,
  });
});

/** GET /api/batches/:id/orders (operator) */
export const getBatchOrders = asyncHandler(async (req, res) => {
  const data = await batchService.getBatchOrders(req.params.id, req.user);
  res.json({ success: true, data });
});
