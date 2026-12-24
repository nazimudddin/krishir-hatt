import { MongoClient, type Db } from "mongodb";

const DB_NAME = process.env.DB_NAME || "krishi-haat";

type MongoGlobal = typeof globalThis & {
  __krishiHaatMongo?: {
    clientPromise?: Promise<MongoClient>;
  };
};

const globalForMongo = globalThis as MongoGlobal;

const getState = () => {
  if (!globalForMongo.__krishiHaatMongo) {
    globalForMongo.__krishiHaatMongo = {};
  }
  return globalForMongo.__krishiHaatMongo;
};

const connectNewClient = async (): Promise<MongoClient> => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not defined in the environment variables");
  }

  const client = new MongoClient(uri, {
    appName: "krishi-haat-web",
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10000,
  });

  try {
    await client.connect();
    return client;
  } catch (error) {
    await client.close().catch(() => {});
    throw error;
  }
};

/**
 * Returns the shared, connected MongoClient.
 *
 * The promise is cached on globalThis so serverless invocations on Vercel reuse
 * the same connection pool instead of opening a new client per request. A failed
 * connection is never cached: it is cleared (and its client closed) so the next
 * request starts with a fresh client instead of reusing a closed topology.
 * The shared client is never closed after an individual request.
 */
export const getMongoClient = async (): Promise<MongoClient> => {
  const state = getState();
  let promise = state.clientPromise;

  if (!promise) {
    promise = connectNewClient();
    state.clientPromise = promise;
    promise.catch(() => {
      if (state.clientPromise === promise) {
        state.clientPromise = undefined;
      }
    });
  }

  let client: MongoClient | undefined;
  try {
    client = await promise;
    // No-op while the client is connected; re-establishes the topology if it
    // was closed by a failed connection attempt instead of leaving it poisoned.
    await client.connect();
    return client;
  } catch (error) {
    if (state.clientPromise === promise) {
      state.clientPromise = undefined;
    }
    if (client) {
      await client.close().catch(() => {});
    }
    throw error;
  }
};

export const getMongoDb = async (): Promise<Db> => {
  const client = await getMongoClient();
  return client.db(DB_NAME);
};
