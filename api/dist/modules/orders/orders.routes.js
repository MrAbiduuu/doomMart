import { Router } from "express";
import { asyncHandler } from "../../src/utilities/async-handler.js";
import { ok } from "../../src/utilities/api-response.js";
import { clampInt, param } from "../../src/utilities/request.js";
import { connectToMongoDB } from "../../src/config/database/db.js";
import { verifyAdmin, verifyBuyer, verifySeller, verifyToken } from "../../src/middleware/auth.js";
import { HttpError } from "../../src/utilities/http-error.js";
export const ordersRouter = Router();
ordersRouter.get("/me", verifyBuyer, asyncHandler(async (req, res) => {
    const page = clampInt(req.query.page, 1, 1, 500);
    const limit = clampInt(req.query.limit, 20, 1, 100);
    const db = await connectToMongoDB();
    const filter = { buyerId: req.auth.id };
    const [items, total] = await Promise.all([
        db.collection("orders").find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
        db.collection("orders").countDocuments(filter),
    ]);
    res.json(ok(items, undefined, { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) }));
}));
ordersRouter.get("/me/:orderId", verifyBuyer, asyncHandler(async (req, res) => {
    const db = await connectToMongoDB();
    const order = await db.collection("orders").findOne({ buyerId: req.auth.id, $or: [{ orderId: param(req, "orderId") }, { _id: param(req, "orderId") }] });
    if (!order)
        throw new HttpError(404, "Order not found.");
    res.json(ok(order));
}));
ordersRouter.get("/seller", verifySeller, asyncHandler(async (req, res) => {
    const page = clampInt(req.query.page, 1, 1, 500);
    const limit = clampInt(req.query.limit, 20, 1, 100);
    const db = await connectToMongoDB();
    const filter = { "items.sellerId": req.auth.id, paymentStatus: "paid" };
    const [items, total] = await Promise.all([
        db.collection("orders").find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
        db.collection("orders").countDocuments(filter),
    ]);
    res.json(ok(items, undefined, { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) }));
}));
ordersRouter.get("/admin", verifyAdmin, asyncHandler(async (req, res) => {
    const page = clampInt(req.query.page, 1, 1, 500);
    const limit = clampInt(req.query.limit, 20, 1, 100);
    const db = await connectToMongoDB();
    const [items, total] = await Promise.all([
        db.collection("orders").find({}).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
        db.collection("orders").countDocuments({}),
    ]);
    res.json(ok(items, undefined, { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) }));
}));
ordersRouter.get("/:id", verifyToken, asyncHandler(async (req, res) => {
    const db = await connectToMongoDB();
    const order = await db.collection("orders").findOne({ $or: [{ orderId: param(req, "id") }, { _id: param(req, "id") }] });
    if (!order)
        throw new HttpError(404, "Order not found.");
    const isOwner = order.buyerId === req.auth?.id;
    const isAdmin = req.auth?.role === "admin";
    if (!isOwner && !isAdmin)
        throw new HttpError(403, "You do not have access to this order.");
    res.json(ok(order));
}));
