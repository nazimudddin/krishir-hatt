import { Router } from "express";
import { verifyUser } from "../../middlewares/auth.middleware.js";
import * as orderController from "./order.controller.js";

const router = Router();

router.post("/", verifyUser, orderController.createOrder);
router.get("/my", verifyUser, orderController.listMyOrders);
router.get("/my/stats", verifyUser, orderController.getMyStats);
router.get("/tran/:tranId", verifyUser, orderController.getOrderByTranId);

export default router;
