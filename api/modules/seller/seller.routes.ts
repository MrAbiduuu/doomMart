import { Router } from "express";
import { asyncHandler } from "../../src/utilities/async-handler.ts";
import { ok } from "../../src/utilities/api-response.ts";
import { clampInt, param } from "../../src/utilities/request.ts";
import { connectToMongoDB } from "../../src/config/database/db.ts";
import { verifySeller } from "../../src/middleware/auth.ts";
import { ObjectId } from "mongodb";

export const sellerRouter = Router();
sellerRouter.use(verifySeller);

sellerRouter.get("/products", asyncHandler(async (req, res) => {
  const page = clampInt(req.query.page, 1, 1, 500);
  const limit = clampInt(req.query.limit, 20, 1, 100);
  const status = typeof req.query.status === "string" ? req.query.status : undefined;
  const db = await connectToMongoDB();
  const filter: Record<string, unknown> = { "seller._id": req.auth!.id };
  if (status) filter.status = status;
  const [items, total] = await Promise.all([
    db.collection("products").find(filter, { projection: { digitalFileId: 0, digitalFileName: 0 } }).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
    db.collection("products").countDocuments(filter),
  ]);
  res.json(ok(items, undefined, { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) }));
}));

sellerRouter.get("/products/:productId", asyncHandler(async (req, res) => {
  const db = await connectToMongoDB();
  const id = param(req, "productId");
  const filter = ObjectId.isValid(id) ? { _id: new ObjectId(id), "seller._id": req.auth!.id } : { slug: id, "seller._id": req.auth!.id };
  const product = await db.collection("products").findOne(filter as any, { projection: { digitalFileId: 0, digitalFileName: 0 } });
  res.json(ok(product));
}));

sellerRouter.patch("/products/:productId/archive", asyncHandler(async (req, res) => {
  const db = await connectToMongoDB();
  const id = param(req, "productId");
  const filter = ObjectId.isValid(id) ? { _id: new ObjectId(id), "seller._id": req.auth!.id } : { slug: id, "seller._id": req.auth!.id };
  await db.collection("products").updateOne(filter as any, { $set: { status: "archived", updatedAt: new Date() } });
  res.json(ok({ id }, "Product archived."));
}));

sellerRouter.get("/orders", asyncHandler(async (req, res) => {
  const page = clampInt(req.query.page, 1, 1, 500);
  const limit = clampInt(req.query.limit, 20, 1, 100);
  const db = await connectToMongoDB();
  const filter = { "items.sellerId": req.auth!.id, paymentStatus: "paid" } as any;
  const [items, total] = await Promise.all([
    db.collection("orders").find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
    db.collection("orders").countDocuments(filter),
  ]);
  res.json(ok(items, undefined, { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) }));
}));
