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
  const requestedLive =
    String(
      process.env.SSLCOMMERZ_IS_LIVE ?? process.env.IS_LIVE ?? "false"
    ).toLowerCase() === "true";
  // Safety guard: live mode only activates when BOTH SSLCOMMERZ_IS_LIVE=true
  // and ALLOW_LIVE_PAYMENTS=true are set. Otherwise stay in sandbox/test mode
  // so no real money can ever be charged by accident.
  const liveAllowed =
    String(process.env.ALLOW_LIVE_PAYMENTS || "").toLowerCase() === "true";
  const isLive = requestedLive && liveAllowed;
  if (requestedLive && !liveAllowed) {
    console.warn(
      "[payments] SSLCOMMERZ_IS_LIVE=true ignored because ALLOW_LIVE_PAYMENTS is not true. Staying in SSLCommerz sandbox mode."
    );
  }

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
  if (!order) return { record: null, created: false };
  const doc = {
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
  };

  try {
    const record = await Payment.create(doc);
    return { record, created: true };
  } catch (error) {
    // Unique index on { tranId, status }: the record already exists.
    if (error?.code === 11000) {
      const existing = await Payment.findOne({
        tranId: order.tranId,
        status,
      });
      return { record: existing, created: false };
    }
    throw error;
  }
}

/**
 * Mark an unpaid order as failed and store its FAILED/CANCELLED record.
 * Uses a conditional update so a concurrent valid payment can never be
 * overwritten, and record creation is idempotent for repeated callbacks.
 */
async function failOrderAndRecord(order, recordStatus, extra = {}) {
  const updated = await Order.findOneAndUpdate(
    {
      _id: order._id,
      paymentStatus: "unpaid",
      status: { $in: ["pending", "failed"] },
    },
    { $set: { status: "failed" } },
    { new: true }
  );

  if (!updated) {
    const fresh = await Order.findById(order._id);
    return { order: fresh || order, updated: false };
  }

  await createPaymentRecord(updated, recordStatus, extra);
  return { order: updated, updated: true };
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

  // Reuse the existing tranId while the order is still pending so a checkout
  // session that was already opened is not orphaned; generate a fresh one
  // only when retrying after a failed/cancelled attempt.
  if (!order.tranId || order.status === "failed") {
    order.tranId = generateTranId();
  }
  const tranId = order.tranId;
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
    // sslcommerz-lts reads `productcategory` (no underscore); keep both keys.
    productcategory: "Agriculture",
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

  // Already processed (e.g. IPN arrived before the browser redirect, or the
  // buyer double-submitted / refreshed the callback).
  if (
    order.paymentStatus === "paid" ||
    order.paymentStatus === "refund_pending" ||
    order.status === "cancelled" ||
    order.status === "confirmed" ||
    order.status === "dispatched" ||
    order.status === "delivered"
  ) {
    return {
      ok:
        order.paymentStatus === "paid" ||
        order.paymentStatus === "refund_pending",
      status: "success",
      alreadyProcessed: true,
      soldOut: order.paymentStatus === "refund_pending",
      order,
      tranId,
    };
  }

  if (!valId) {
    const { order: updated } = await failOrderAndRecord(order, "FAILED", {
      gatewayResponse: toStoredResponse(payload),
    });
    return {
      ok: false,
      status: "failed",
      message: "Missing val_id.",
      order: updated,
      tranId,
    };
  }

  const { storeId, storePass, isLive } = getStoreConfig();
  const sslcz = new SSLCommerzPayment(storeId, storePass, isLive);

  let validation;
  try {
    validation = await sslcz.validate({ val_id: valId });
  } catch (error) {
    validation = error;
  }

  // Gateway unreachable / timeout: do not mark the order failed or consume
  // stock. The IPN or a retry can reconcile once validation is reachable.
  if (validation instanceof Error) {
    return {
      ok: false,
      status: "failed",
      temporary: true,
      message:
        "Could not verify this payment with SSLCommerz right now. Please wait a moment and check your orders.",
      order,
      tranId,
    };
  }

  const validStatus = ["VALID", "VALIDATED"].includes(validation?.status);
  const amountMatches =
    validation &&
    Math.abs(Number(validation.amount) - Number(order.totalAmount)) < 0.01;
  const tranMatches =
    validation &&
    (!validation.tran_id || String(validation.tran_id) === String(order.tranId));

  if (!validStatus || !amountMatches || !tranMatches) {
    const { order: updated } = await failOrderAndRecord(order, "FAILED", {
      valId,
      gatewayResponse: toStoredResponse(validation),
    });
    return {
      ok: false,
      status: "failed",
      message: "Payment validation failed.",
      order: updated,
      tranId,
    };
  }

  // Atomic claim: only one callback can create the VALID record for this
  // tranId (unique index on { tranId, status }). The loser treats the payment
  // as already processed, so stock is never decremented twice.
  const paymentClaim = await createPaymentRecord(order, "VALID", {
    valId,
    cardType: validation.card_type || "",
    gatewayResponse: toStoredResponse(validation),
  });

  if (!paymentClaim.created) {
    const fresh = await Order.findById(order._id);
    return {
      ok: true,
      status: "success",
      alreadyProcessed: true,
      soldOut: fresh?.paymentStatus === "refund_pending",
      order: fresh || order,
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

  if (!updatedBatch) {
    // The kg is gone (or batch was closed): keep VALID payment for refund.
    const cancelled = await Order.findByIdAndUpdate(
      order._id,
      { $set: { status: "cancelled", paymentStatus: "refund_pending" } },
      { new: true }
    );
    return {
      ok: true,
      status: "success",
      soldOut: true,
      message: "Batch sold out — order cancelled with refund pending.",
      order: cancelled || order,
      tranId,
    };
  }

  const confirmed = await Order.findByIdAndUpdate(
    order._id,
    { $set: { status: "confirmed", paymentStatus: "paid" } },
    { new: true }
  );

  return {
    ok: true,
    status: "success",
    soldOut: false,
    message: "Payment validated and order confirmed.",
    order: confirmed || order,
    tranId,
  };
}

async function markPaymentFailed(payload = {}, recordStatus = "FAILED") {
  const tranId = String(payload.tran_id || "");
  if (!tranId) return { order: null, tranId };

  const order = await Order.findOne({ tranId });
  if (!order) return { order: null, tranId };

  // Never fails/overwrites an order that is already paid or fulfilled.
  if (
    order.paymentStatus !== "unpaid" ||
    !["pending", "failed"].includes(order.status)
  ) {
    return { order, tranId };
  }

  const { order: updated } = await failOrderAndRecord(order, recordStatus, {
    gatewayResponse: toStoredResponse(payload),
  });
  return { order: updated, tranId };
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
  const status = String(payload.status || "").toUpperCase();
  if (status === "FAILED") {
    await markPaymentFailed(payload, "FAILED");
    return { ok: true, message: "IPN: failed payment recorded." };
  }
  if (status === "CANCELLED") {
    await markPaymentFailed(payload, "CANCELLED");
    return { ok: true, message: "IPN: cancelled payment recorded." };
  }
  return completePayment(payload);
}

/** Buyer: own payment records. */
export async function listMyPayments(userEmail) {
  return Payment.find({ buyerEmail: String(userEmail).toLowerCase() })
    .sort({ createdAt: -1 })
    .lean();
}
