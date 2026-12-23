import "server-only";

import type { Db } from "mongodb";

/**
 * Creates the indexes the app's query paths rely on.
 * Best-effort and idempotent: existing indexes with different options are skipped.
 */
export async function ensureIndexes(db: Db): Promise<void> {
  await Promise.allSettled([
    db.collection("products").createIndex({ status: 1, category: 1 }),
    db.collection("products").createIndex({ status: 1, price: 1 }),
    db.collection("products").createIndex({ "seller._id": 1 }),
    db.collection("reviews").createIndex({ productId: 1, createdAt: -1 }),
    db.collection("reviews").createIndex({ userId: 1 }),
    db.collection("payments").createIndex({ stripeSessionId: 1 }),
    db.collection("payments").createIndex({ buyerId: 1 }),
    db.collection("payments").createIndex({ buyerEmail: 1 }),
    db.collection("orders").createIndex({ buyerId: 1 }),
    db.collection("sellerapplications").createIndex({ userId: 1, status: 1 }),
    db.collection("auditLogs").createIndex({ createdAt: -1 }),
  ]);
}
