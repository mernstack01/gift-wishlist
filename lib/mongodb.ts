import mongoose from "mongoose";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("MONGODB_URI is required. Add it to .env.local.");
}

const mongoUri = uri;

type CachedConnection = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalWithMongoose = globalThis as typeof globalThis & {
  mongooseCache?: CachedConnection;
};

const cached =
  globalWithMongoose.mongooseCache ??
  (globalWithMongoose.mongooseCache = { conn: null, promise: null });

export async function connectMongo() {
  if (cached.conn) return cached.conn;

  cached.promise ??= mongoose.connect(mongoUri, {
    bufferCommands: false,
    dbName: process.env.MONGODB_DB || undefined
  });

  cached.conn = await cached.promise;
  return cached.conn;
}
