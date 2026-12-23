import { MongoClient } from "mongodb";

import { ensureIndexes } from "./indexes";

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("MONGODB_URI is not set");
}

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

const client = new MongoClient(uri);
const clientPromise = global._mongoClientPromise ?? client.connect();

if (process.env.NODE_ENV !== "production") {
  global._mongoClientPromise = clientPromise;
}

export function getMongoClient() {
  return clientPromise;
}

let indexPromise: Promise<void> | null = null;

export async function getDb() {
  const connectedClient = await getMongoClient();
  const dbName = process.env.MONGODB_DB_NAME;
  const db = dbName ? connectedClient.db(dbName) : connectedClient.db();
  if (!indexPromise) {
    indexPromise = ensureIndexes(db).catch(() => undefined);
  }
  await indexPromise;
  return db;
}
