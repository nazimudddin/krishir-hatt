import { Router } from "express";
import {
  verifyOperator,
  verifyVerifiedOperator,
} from "../../middlewares/auth.middleware.js";
import * as batchController from "./batch.controller.js";

const router = Router();

router.get("/", batchController.listBatches);
// Static paths must be declared before "/:id"
router.get("/my", verifyOperator, batchController.listMyBatches);
router.post("/", verifyVerifiedOperator, batchController.createBatch);

router.get("/:id/orders", verifyOperator, batchController.getBatchOrders);
router.patch(
  "/:id/status",
  verifyVerifiedOperator,
  batchController.changeBatchStatus
);
router.get("/:id", batchController.getBatch);
router.patch("/:id", verifyVerifiedOperator, batchController.updateBatch);
router.delete("/:id", verifyVerifiedOperator, batchController.deleteBatch);

export default router;
