import { Router } from "express";
import { asyncHandler } from "../../src/utilities/async-handler.js";
import { ok } from "../../src/utilities/api-response.js";
import { clampInt, param } from "../../src/utilities/request.js";
import { connectToMongoDB } from "../../src/config/database/db.js";
export const reviewsRouter = Router();
reviewsRouter.get("/", asyncHandler(async (req, res) => {
    const limit = clampInt(req.query.limit, 10, 1, 100);
    const db = await connectToMongoDB();
    const items = await db.collection("reviews").find({}).sort({ createdAt: -1 }).limit(limit).toArray();
    res.json(ok(items));
}));
reviewsRouter.get("/product/:productId", asyncHandler(async (req, res) => {
    const productId = param(req, "productId");
    const page = clampInt(req.query.page, 1, 1, 500);
    const limit = clampInt(req.query.limit, 20, 1, 100);
    const db = await connectToMongoDB();
    const filter = { productId };
    const [items, total] = await Promise.all([
        db.collection("reviews").find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
        db.collection("reviews").countDocuments(filter),
    ]);
    res.json(ok(items, undefined, { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) }));
}));
