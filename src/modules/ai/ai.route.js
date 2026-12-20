import { Router } from "express";
import { verifyOperator, verifyUser } from "../../middlewares/auth.middleware.js";
import * as aiController from "./ai.controller.js";

const router = Router();

router.post("/chat", verifyUser, aiController.chat);
router.post("/batch-description", verifyOperator, aiController.batchDescription);

export default router;
