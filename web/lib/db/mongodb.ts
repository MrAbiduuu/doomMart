import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("MONGODB_URI is not set");
}

declare global {
  // eslint-disable-next-line no-var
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

export async function getDb() {
  const connectedClient = await getMongoClient();
  const dbName = process.env.MONGODB_DB_NAME;
  return dbName ? connectedClient.db(dbName) : connectedClient.db();
}
