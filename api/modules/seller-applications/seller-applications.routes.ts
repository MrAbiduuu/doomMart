import { Router } from "express";
import { asyncHandler } from "../../src/utilities/async-handler.ts";
import { ok } from "../../src/utilities/api-response.ts";
import { HttpError } from "../../src/utilities/http-error.ts";
import { clampInt, param } from "../../src/utilities/request.ts";
import { connectToMongoDB } from "../../src/config/database/db.ts";
import { verifyAdmin, verifyBuyer, verifyToken } from "../../src/middleware/auth.ts";
import { ObjectId } from "mongodb";

export const sellerApplicationsRouter = Router();

sellerApplicationsRouter.post("/", verifyBuyer, asyncHandler(async (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const storeName = typeof body.storeName === "string" ? body.storeName.trim() : "";
  const storeDescription = typeof body.storeDescription === "string" ? body.storeDescription.trim() : "";
  if (storeName.length < 2 || storeDescription.length < 10) throw new HttpError(400, "Store name and description are required.");
  const db = await connectToMongoDB();
  const existing = await db.collection("sellerapplications").findOne({ userId: req.auth!.id, status: "pending" });
  if (existing) throw new HttpError(409, "You already have a pending seller application.");
  const doc = { userId: req.auth!.id, email: req.auth!.email, name: req.auth!.name, storeName, storeDescription, status: "pending", createdAt: new Date(), updatedAt: new Date() };
  const result = await db.collection("sellerapplications").insertOne(doc);
  res.status(201).json(ok({ ...doc, _id: result.insertedId }, "Seller application submitted."));
}));

sellerApplicationsRouter.get("/me", verifyToken, asyncHandler(async (req, res) => {
  const db = await connectToMongoDB();
  const item = await db.collection("sellerapplications").findOne({ userId: req.auth!.id }, { sort: { createdAt: -1 } });
  res.json(ok(item));
}));

sellerApplicationsRouter.get("/admin", verifyAdmin, asyncHandler(async (req, res) => {
  const status = typeof req.query.status === "string" ? req.query.status : undefined;
  const page = clampInt(req.query.page, 1, 1, 500);
  const limit = clampInt(req.query.limit, 20, 1, 100);
  const filter = status ? { status } : {};
  const db = await connectToMongoDB();
  const [items, total] = await Promise.all([
    db.collection("sellerapplications").find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
    db.collection("sellerapplications").countDocuments(filter),
  ]);
  res.json(ok(items, undefined, { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) }));
}));

sellerApplicationsRouter.get("/admin/:applicationId", verifyAdmin, asyncHandler(async (req, res) => {
  const db = await connectToMongoDB();
  const id = param(req, "applicationId");
  const item = await db.collection("sellerapplications").findOne(ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { _id: id as any });
  if (!item) throw new HttpError(404, "Seller application not found.");
  res.json(ok(item));
}));

sellerApplicationsRouter.patch("/admin/:applicationId/approve", verifyAdmin, asyncHandler(async (req, res) => {
  const db = await connectToMongoDB();
  const id = param(req, "applicationId");
  const filter = ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { _id: id as any };
  const app = await db.collection("sellerapplications").findOne(filter);
  if (!app) throw new HttpError(404, "Seller application not found.");
  await db.collection("sellerapplications").updateOne(filter, { $set: { status: "approved", reviewedAt: new Date(), reviewedBy: req.auth!.id, updatedAt: new Date() } });
  if (app.userId) {
    await db.collection("users").updateOne({ $or: [{ _id: app.userId as any }, { id: app.userId }] } as any, { $set: { role: "seller", updatedAt: new Date() } });
  }
  res.json(ok({ id }, "Seller application approved."));
}));

sellerApplicationsRouter.patch("/admin/:applicationId/reject", verifyAdmin, asyncHandler(async (req, res) => {
  const reason = typeof (req.body as any)?.reason === "string" ? (req.body as any).reason.trim() : "";
  if (!reason) throw new HttpError(400, "A rejection reason is required.");
  const db = await connectToMongoDB();
  const id = param(req, "applicationId");
  const filter = ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { _id: id as any };
  const result = await db.collection("sellerapplications").updateOne(filter, { $set: { status: "rejected", rejectionReason: reason, reviewedAt: new Date(), reviewedBy: req.auth!.id, updatedAt: new Date() } });
  if (result.matchedCount === 0) throw new HttpError(404, "Seller application not found.");
  res.json(ok({ id }, "Seller application rejected."));
}));

sellerApplicationsRouter.get("/admin/count", verifyAdmin, asyncHandler(async (req, res) => {
  const db = await connectToMongoDB();
  const count = await db.collection("sellerapplications").countDocuments({ status: "pending" });
  res.json({ pendingCount: count });
}));
