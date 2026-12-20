import { Router } from "express";
import { verifyUser } from "../../middlewares/auth.middleware.js";
import * as paymentController from "./payment.controller.js";

const router = Router();

// Buyer starts/retries an SSLCommerz checkout
router.post("/initiate", verifyUser, paymentController.initiatePayment);

// Payment history for the logged-in buyer
router.get("/my", verifyUser, paymentController.listMyPayments);

// Callbacks from SSLCommerz (public - SSLCommerz calls these without our token)
router.all("/success", paymentController.paymentSuccess);
router.all("/fail", paymentController.paymentFail);
router.all("/cancel", paymentController.paymentCancel);
router.all("/ipn", paymentController.paymentIpn);

export default router;
