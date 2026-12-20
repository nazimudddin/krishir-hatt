import { asyncHandler } from "../../utils/helpers.js";
import * as orderService from "./order.service.js";
import * as paymentService from "../payment/payment.service.js";

/** POST /api/orders (buyer) - creates the order and starts SSLCommerz checkout. */
export const createOrder = asyncHandler(async (req, res) => {
  const order = await orderService.createOrder(req.user, req.body || {});
  let payment = null;
  let paymentError = "";

  try {
    payment = await paymentService.initPaymentForOrder(req.user, order._id);
    order.tranId = payment.tranId;
  } catch (error) {
    paymentError = error.message || "Could not start SSLCommerz checkout.";
  }

  res.status(201).json({
    success: true,
    message: payment
      ? "Order created. Redirecting to secure SSLCommerz checkout."
      : `Order created, but payment could not start: ${paymentError}`,
    data: {
      order,
      gatewayPageURL: payment?.gatewayPageURL || null,
      paymentError,
    },
  });
});

/** GET /api/orders/my (buyer) */
export const listMyOrders = asyncHandler(async (req, res) => {
  const orders = await orderService.listMyOrders(req.user.email);
  res.json({ success: true, data: orders });
});

/** GET /api/orders/my/stats (buyer) */
export const getMyStats = asyncHandler(async (req, res) => {
  const stats = await orderService.getUserStats(req.user.email);
  res.json({ success: true, data: stats });
});

/** GET /api/orders/tran/:tranId (buyer) */
export const getOrderByTranId = asyncHandler(async (req, res) => {
  const order = await orderService.getMyOrderByTranId(
    req.user.email,
    req.params.tranId
  );
  res.json({ success: true, data: order });
});
