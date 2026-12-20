import { Router } from "express";
import { verifyAdmin } from "../../middlewares/auth.middleware.js";
import * as cropController from "./crop.controller.js";

const router = Router();

router.get("/", cropController.listCrops);
router.get("/:id", cropController.getCrop);

router.post("/", verifyAdmin, cropController.createCrop);
router.patch("/:id", verifyAdmin, cropController.updateCrop);
router.delete("/:id", verifyAdmin, cropController.deleteCrop);

export default router;
