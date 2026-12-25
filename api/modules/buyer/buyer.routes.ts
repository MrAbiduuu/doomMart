import { Router } from "express";
import { asyncHandler } from "../../src/utilities/async-handler.ts";
import { ok } from "../../src/utilities/api-response.ts";
import { connectToMongoDB } from "../../src/config/database/db.ts";
import { verifyBuyer } from "../../src/middleware/auth.ts";

export const buyerRouter = Router();
buyerRouter.use(verifyBuyer);

buyerRouter.get("/dashboard/summary", asyncHandler(async (req, res) => {
  const db = await connectToMongoDB();
  const buyerId = req.auth!.id;
  const [orders, reviews] = await Promise.all([
    db.collection("orders").find({ buyerId, paymentStatus: "paid" }).toArray(),
    db.collection("reviews").countDocuments({ userId: buyerId }),
  ]);
  const totalSpent = orders.reduce((sum: number, o: any) => sum + (Number(o.total) || Number(o.amountCents || 0) / 100 || 0), 0);
  const purchases = orders.length;
  const downloadable = orders.reduce((sum: number, o: any) => sum + (Array.isArray(o.items) ? o.items.length : 1), 0);
  res.json(ok({ purchases, totalSpent: Math.round(totalSpent * 100) / 100, downloadableProducts: downloadable, reviews }));
}));

buyerRouter.get("/purchases", asyncHandler(async (req, res) => {
  const db = await connectToMongoDB();
  const items = await db.collection("orders").find({ buyerId: req.auth!.id }).sort({ createdAt: -1 }).toArray();
  res.json(ok(items));
}));
