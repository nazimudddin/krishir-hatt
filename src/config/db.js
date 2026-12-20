import mongoose from "mongoose";

const DB_NAME = process.env.DB_NAME || "krishi-haat";

mongoose.set("strictQuery", true);

/**
 * Connects to MongoDB using Mongoose. server.js awaits this before
 * starting Express so every module model can be used immediately.
 */
export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is not defined in the environment variables");
  }

  await mongoose.connect(uri, {
    dbName: DB_NAME,
    serverSelectionTimeoutMS: 15000,
  });

  console.log(`MongoDB connected (database: ${DB_NAME})`);
  return mongoose.connection;
};

/** Returns the shared database instance (useful for raw driver access). */
export const getDB = () => {
  if (!mongoose.connection.db) {
    throw new Error("Database is not connected. Call connectDB() first.");
  }
  return mongoose.connection.db;
};

/** Closes the MongoDB connection gracefully. */
export const closeDB = async () => {
  await mongoose.disconnect();
};

export default connectDB;
