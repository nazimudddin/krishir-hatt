import crypto from "node:crypto";
import SSLCommerzPayment from "sslcommerz-lts";

import { createHttpError, round2 } from "../../utils/helpers.js";
import { Batch } from "../batch/batch.model.js";
import { isHarvestClosed } from "../batch/batch.service.js";
import { Order } from "../order/order.model.js";
import { Payment } from "./payment.model.js";

const NOT_CONFIGURED_MESSAGE =
  "SSLCommerz is not configured. Add SSLCOMMERZ_STORE_ID and SSLCOMMERZ_STORE_PASSWORD to server/.env.";

function getStoreConfig() {
  const storeId = process.env.SSLCOMMERZ_STORE_ID || process.env.STOR_ID;
  const storePass =
    process.env.SSLCOMMERZ_STORE_PASSWORD || process.env.STOR_PASS;
  const isLive =
    String(
      process.env.SSLCOMMERZ_IS_LIVE ?? process.env.IS_LIVE ?? "false"
    ).toLowerCase() === "true";

  if (!storeId || !storePass) {
    throw createHttpError(503, NOT_CONFIGURED_MESSAGE);
  }

  return { storeId, storePass, isLive };
}

function frontendBase() {
  return (process.env.FRONTEND_URL || "http://localhost:3000").replace(/\/$/, "");
}

function serverBase() {
  return (
    process.env.SERVER_URL || `http://localhost:${process.env.PORT || 5000}`
  ).replace(/\/$/, "");
}

function clientRedirect(path, tranId, extra = {}) {
  const params = new URLSearchParams();
  if (tranId) params.set("tranId", tranId);
  Object.entries(extra).forEach(([key, value]) => {
    if (value) params.set(key, String(value));
  });
  const query = params.toString();
  return `${frontendBase()}/payment/${path}${query ? `?${query}` : ""}`;
}

function toStoredResponse(response) {
  if (!response) return {};
  if (response instanceof Error) return { error: response.message };
  return response;
}

function generateTranId() {
  return `KH-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

async function createPaymentRecord(order, status, extra = {}) {
  if (!order) return null;
  const existing = await Payment.findOne({
    tranId: order.tranId,
    status,
  });
  if (existing && status === "VALID") return existing;

  return Payment.create({
    orderId: order._id,
    batchId: order.batchId,
    tranId: order.tranId,
    valId: extra.valId || "",
    amount: order.totalAmount,
    currency: "BDT",
    status,
    cardType: extra.cardType || "",
    buyerEmail: order.buyerEmail || "",
    operatorEmail: order.operatorEmail || "",
    cropName: order.cropName || "",
    cropCategory: order.cropCategory || "",
    gatewayResponse: extra.gatewayResponse || {},
    createdAt: new Date(),
  });
}

/**
 * Start an SSLCommerz checkout for an unpaid order and return the
 * GatewayPageURL for the browser to redirect to.
 */
export async function initPaymentForOrder(user, orderOrId) {
  const { storeId, storePass, isLive } = getStoreConfig();

  if (!orderOrId) throw createHttpError(400, "Order id is required.");
  const order = await Order.findById(orderOrId);

  if (!order) throw createHttpError(404, "Order not found.");
  if (String(order.buyerEmail).toLowerCase() !== String(user.email).toLowerCase()) {
    throw createHttpError(403, "You can only pay for your own orders.");
  }
  if (order.paymentStatus === "paid") {
    throw createHttpError(400, "This order is already paid.");
  }
  if (!["pending", "failed"].includes(order.status)) {
    throw createHttpError(400, "This order can no longer be paid.");
  }

  const batch = await Batch.findById(order.batchId).lean();
  if (!batch) throw createHttpError(404, "Harvest batch not found.");
  if (batch.status !== "open") {
    throw createHttpError(400, "This batch is not open for orders.");
  }
  if (isHarvestClosed(batch.harvestDate)) {
    throw createHttpError(400, "Orders for this batch have closed.");
  }
  if (batch.availableKg < order.quantityKg) {
    throw createHttpError(
      400,
      `Only ${batch.availableKg} kg is left in this batch.`
    );
  }

  const tranId = generateTranId();
  order.tranId = tranId;
  if (order.status === "failed") order.status = "pending";
  await order.save();

  const sslcz = new SSLCommerzPayment(storeId, storePass, isLive);
  const data = {
    total_amount: round2(order.totalAmount),
    currency: "BDT",
    tran_id: tranId,
    success_url: `${serverBase()}/api/payments/success`,
    fail_url: `${serverBase()}/api/payments/fail`,
    cancel_url: `${serverBase()}/api/payments/cancel`,
    ipn_url: `${serverBase()}/api/payments/ipn`,
    shipping_method: "NO",
    num_of_item: 1,
    product_name: order.batchTitle || order.cropName || "Harvest pre-order",
    product_category: "Agriculture",
    product_profile: "general",
    cus_name: order.buyerName || user.name,
    cus_email: order.buyerEmail || user.email,
    cus_add1: order.deliveryAddress || "Bangladesh",
    cus_city: order.deliveryDistrict || "Dhaka",
    cus_postcode: "1000",
    cus_country: "Bangladesh",
    cus_phone: order.buyerPhone || "01700000000",
    ship_name: order.buyerName || user.name,
    ship_add1: order.deliveryAddress || "Bangladesh",
    ship_city: order.deliveryDistrict || "Dhaka",
    ship_postcode: 1000,
    ship_country: "Bangladesh",
  };

  let apiResponse;
  try {
    apiResponse = await sslcz.init(data);
  } catch (error) {
    apiResponse = error;
  }

  if (!apiResponse || !apiResponse.GatewayPageURL) {
    const reason =
      apiResponse?.failedreason ||
      apiResponse?.message ||
      "SSLCommerz did not return a payment page URL.";
    throw createHttpError(502, `Could not start SSLCommerz checkout: ${reason}`);
  }

  return {
    gatewayPageURL: apiResponse.GatewayPageURL,
    tranId,
    order,
  };
}

/**
 * Validate an SSLCommerz transaction and confirm the order.
 * Uses an atomic conditional update on the batch so a batch can never oversell
 * (Challenge 4). If the kg is gone, the order becomes cancelled / refund_pending.
 */
async function completePayment(payload = {}) {
  const tranId = String(payload.tran_id || "");
  const valId = String(payload.val_id || "");

  if (!tranId) {
    return { ok: false, status: "failed", message: "Missing tran_id." };
  }

  const order = await Order.findOne({ tranId });
  if (!order) {
    return { ok: false, status: "failed", message: "Order not found.", tranId };
  }

  // Already processed (e.g. IPN arrived before the browser redirect).
  if (
    order.paymentStatus === "paid" ||
    order.status === "cancelled" ||
    order.status === "confirmed" ||
    order.status === "dispatched" ||
    order.status === "delivered"
  ) {
    return {
      ok: order.paymentStatus === "paid" || order.paymentStatus === "refund_pending",
      status: "success",
      alreadyProcessed: true,
      soldOut: order.paymentStatus === "refund_pending",
      order,
      tranId,
    };
  }

  if (!valId) {
    await createPaymentRecord(order, "FAILED", {
      gatewayResponse: toStoredResponse(payload),
    });
    order.status = "failed";
    await order.save();
    return { ok: false, status: "failed", message: "Missing val_id.", order, tranId };
  }

  const { storeId, storePass, isLive } = getStoreConfig();
  const sslcz = new SSLCommerzPayment(storeId, storePass, isLive);

  let validation;
  try {
    validation = await sslcz.validate({ val_id: valId });
  } catch (error) {
    validation = error;
  }

  const validStatus = ["VALID", "VALIDATED"].includes(validation?.status);
  const amountMatches =
    validation &&
    Math.abs(Number(validation.amount) - Number(order.totalAmount)) < 0.01;
  const tranMatches =
    validation &&
    (!validation.tran_id || String(validation.tran_id) === String(order.tranId));

  if (!validStatus || !amountMatches || !tranMatches) {
    await createPaymentRecord(order, "FAILED", {
      valId,
      gatewayResponse: toStoredResponse(validation),
    });
    order.status = "failed";
    await order.save();
    return {
      ok: false,
      status: "failed",
      message: "Payment validation failed.",
      order,
      tranId,
    };
  }

  // Atomic conditional stock reduction: never let availableKg go below 0.
  const updatedBatch = await Batch.findOneAndUpdate(
    {
      _id: order.batchId,
      status: "open",
      availableKg: { $gte: order.quantityKg },
    },
    { $inc: { availableKg: -order.quantityKg } },
    { new: true }
  );

  await createPaymentRecord(order, "VALID", {
    valId,
    cardType: validation.card_type || "",
    gatewayResponse: toStoredResponse(validation),
  });

  if (!updatedBatch) {
    // The kg is gone (or batch was closed): keep VALID payment for refund.
    order.status = "cancelled";
    order.paymentStatus = "refund_pending";
    await order.save();
    return {
      ok: true,
      status: "success",
      soldOut: true,
      message: "Batch sold out — order cancelled with refund pending.",
      order,
      tranId,
    };
  }

  order.status = "confirmed";
  order.paymentStatus = "paid";
  await order.save();

  return {
    ok: true,
    status: "success",
    soldOut: false,
    message: "Payment validated and order confirmed.",
    order,
    tranId,
  };
}

async function markPaymentFailed(payload = {}, recordStatus = "FAILED") {
  const tranId = String(payload.tran_id || "");
  if (!tranId) return { order: null, tranId };

  const order = await Order.findOne({ tranId });
  if (!order) return { order: null, tranId };

  if (
    order.paymentStatus === "paid" ||
    order.paymentStatus === "refund_pending" ||
    order.status === "confirmed" ||
    order.status === "dispatched" ||
    order.status === "delivered"
  ) {
    return { order, tranId };
  }

  await createPaymentRecord(order, recordStatus, {
    gatewayResponse: toStoredResponse(payload),
  });
  order.status = "failed";
  await order.save();
  return { order, tranId };
}

/** SSLCommerz POSTs/redirects here after a successful payment. */
export async function handleSuccess(payload = {}) {
  const result = await completePayment(payload);
  const tranId = result.tranId || payload.tran_id;
  if (!result.ok) {
    return clientRedirect("fail", tranId);
  }
  return clientRedirect("success", tranId, {
    soldout: result.soldOut ? "1" : "",
  });
}

export async function handleFail(payload = {}) {
  const { tranId } = await markPaymentFailed(payload, "FAILED");
  return clientRedirect("fail", tranId);
}

export async function handleCancel(payload = {}) {
  const { tranId } = await markPaymentFailed(payload, "CANCELLED");
  return clientRedirect("cancel", tranId);
}

export async function handleIpn(payload = {}) {
  return completePayment(payload);
}

/** Buyer: own payment records. */
export async function listMyPayments(userEmail) {
  return Payment.find({ buyerEmail: String(userEmail).toLowerCase() })
    .sort({ createdAt: -1 })
    .lean();
}
