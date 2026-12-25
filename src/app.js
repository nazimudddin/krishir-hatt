import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import cropRouter from "./modules/crop/crop.route.js";
import batchRouter from "./modules/batch/batch.route.js";
import orderRouter from "./modules/order/order.route.js";
import paymentRouter from "./modules/payment/payment.route.js";
import aiRouter from "./modules/ai/ai.route.js";
import {
  adminRouter,
  authRouter,
  operatorRouter,
} from "./modules/user/user.route.js";

const app = express();

// Build explicit CORS origin allow-list from environment variables.
const buildAllowedOrigins = () => {
  const raw = [
    process.env.FRONTEND_URL,
    process.env.BETTER_AUTH_URL,
    ...(process.env.CORS_ORIGINS || "").split(","),
    ...(process.env.NODE_ENV === "production"
      ? []
      : ["http://localhost:3000", "http://127.0.0.1:3000"]),
  ];

  return new Set(
    raw
      .map((origin) => String(origin || "").trim().replace(/\/$/, ""))
      .filter(Boolean)
  );
};

const allowedOrigins = buildAllowedOrigins();

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no Origin header (SSLCommerz callbacks, curl, server-to-server)
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/$/, "");
      if (allowedOrigins.has(normalized)) return callback(null, true);
      return callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// Serverless runtimes (Vercel) import this app directly without running
// server.js, so make sure MongoDB is connected before handling API requests.
// Locally, server.js already connects before listen(), so this is a no-op.
let dbConnectPromise = null;

const ensureDbConnected = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) return next();

    if (mongoose.connection.readyState === 2) {
      await mongoose.connection.asPromise();
      return next();
    }

    if (!dbConnectPromise) {
      dbConnectPromise = connectDB().catch((error) => {
        dbConnectPromise = null;
        throw error;
      });
    }

    await dbConnectPromise;
    next();
  } catch (error) {
    next(error);
  }
};

app.use("/api", ensureDbConnected);

// Token exchange (BetterAuth cookie -> JWT) and role-based routers
app.use("/api/auth", authRouter);
app.use("/api/crops", cropRouter);
app.use("/api/batches", batchRouter);
app.use("/api/orders", orderRouter);
app.use("/api/payments", paymentRouter);
app.use("/api/ai", aiRouter);
app.use("/api/admin", adminRouter);
app.use("/api/operator", operatorRouter);

// Health-check route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "KrishiHaat API is running",
  });
});

// Unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Central error handler
app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = error.statusCode || 500;
  let message = error.message || "Internal server error";

  if (error.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource id.";
  } else if (error.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(error.errors || {})
      .map((item) => item.message)
      .join(" ");
  } else if (error.code === 11000) {
    statusCode = 400;
    message = "A record with these details already exists.";
  }

  if (statusCode >= 500) {
    console.error(error);
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
});

export default app;
