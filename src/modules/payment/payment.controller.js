import { asyncHandler } from "../../utils/helpers.js";
import * as paymentService from "./payment.service.js";

/** POST /api/payments/initiate (buyer) */
export const initiatePayment = asyncHandler(async (req, res) => {
  const data = await paymentService.initPaymentForOrder(
    req.user,
    req.body?.orderId
  );
  res.status(201).json({
    success: true,
    message: "Payment session created.",
    data,
  });
});

export const paymentSuccess = asyncHandler(async (req, res) => {
  const redirectUrl = await paymentService.handleSuccess({
    ...req.query,
    ...req.body,
  });
  res.redirect(redirectUrl);
});

export const paymentFail = asyncHandler(async (req, res) => {
  const redirectUrl = await paymentService.handleFail({
    ...req.query,
    ...req.body,
  });
  res.redirect(redirectUrl);
});

export const paymentCancel = asyncHandler(async (req, res) => {
  const redirectUrl = await paymentService.handleCancel({
    ...req.query,
    ...req.body,
  });
  res.redirect(redirectUrl);
});

export const paymentIpn = asyncHandler(async (req, res) => {
  const result = await paymentService.handleIpn({ ...req.query, ...req.body });
  res.status(200).json({
    success: Boolean(result.ok),
    message: result.message || "IPN processed.",
  });
});

/** GET /api/payments/my (buyer) */
export const listMyPayments = asyncHandler(async (req, res) => {
  const payments = await paymentService.listMyPayments(req.user.email);
  res.json({ success: true, data: payments });
});
