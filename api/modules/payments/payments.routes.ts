import { Router } from "express";
import { asyncHandler } from "../../src/utilities/async-handler.ts";
import { ok } from "../../src/utilities/api-response.ts";
import { clampInt, param } from "../../src/utilities/request.ts";
import { connectToMongoDB } from "../../src/config/database/db.ts";
import { verifyAdmin, verifyToken } from "../../src/middleware/auth.ts";
import { HttpError } from "../../src/utilities/http-error.ts";

export const paymentsRouter = Router();

paymentsRouter.get("/", verifyAdmin, asyncHandler(async (req, res) => {
  const page = clampInt(req.query.page, 1, 1, 500);
  const limit = clampInt(req.query.limit, 20, 1, 100);
  const db = await connectToMongoDB();
  const [items, total] = await Promise.all([
    db.collection("payments").find({}, { projection: { rawSession: 0 } }).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
    db.collection("payments").countDocuments({}),
  ]);
  res.json(ok(items, undefined, { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) }));
}));

paymentsRouter.get("/:paymentId", verifyToken, asyncHandler(async (req, res) => {
  const db = await connectToMongoDB();
  const id = param(req, "paymentId");
  const payment = await db.collection("payments").findOne({ $or: [{ stripeSessionId: id }, { _id: id as any }] } as any, { projection: { rawSession: 0 } });
  if (!payment) throw new HttpError(404, "Payment not found.");
  const isOwner = (payment as any).buyerId === req.auth?.id || (payment as any).buyerEmail === req.auth?.email;
  const isAdmin = req.auth?.role === "admin";
  if (!isOwner && !isAdmin) throw new HttpError(403, "You do not have access to this payment.");
  res.json(ok(payment));
}));
