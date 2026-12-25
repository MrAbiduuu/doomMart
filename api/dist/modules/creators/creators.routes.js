import { Router } from "express";
import { asyncHandler } from "../../src/utilities/async-handler.js";
import { ok } from "../../src/utilities/api-response.js";
import { clampInt, param, userIdFilter } from "../../src/utilities/request.js";
import { connectToMongoDB } from "../../src/config/database/db.js";
import { HttpError } from "../../src/utilities/http-error.js";
export const creatorsRouter = Router();
creatorsRouter.get("/", asyncHandler(async (req, res) => {
    const limit = clampInt(req.query.limit, 12, 1, 100);
    const db = await connectToMongoDB();
    const creators = await db.collection("user").find({ role: { $in: ["seller", "admin"] }, banned: { $ne: true }, blocked: { $ne: true } }, { projection: { name: 1, image: 1, bio: 1, role: 1, createdAt: 1 } }).sort({ createdAt: -1 }).limit(limit).toArray();
    res.json(ok(creators.map((c) => ({ ...c, _id: String(c._id) }))));
}));
creatorsRouter.get("/:creatorId", asyncHandler(async (req, res) => {
    const db = await connectToMongoDB();
    const creator = await db.collection("user").findOne(userIdFilter(param(req, "creatorId")), { projection: { name: 1, image: 1, bio: 1, role: 1, createdAt: 1 } });
    if (!creator || !["seller", "admin"].includes(String(creator.role)))
        throw new HttpError(404, "Creator not found.");
    res.json(ok({ ...creator, _id: String(creator._id) }));
}));
creatorsRouter.get("/:creatorId/products", asyncHandler(async (req, res) => {
    const creatorId = param(req, "creatorId");
    const page = clampInt(req.query.page, 1, 1, 500);
    const limit = clampInt(req.query.limit, 20, 1, 100);
    const db = await connectToMongoDB();
    const filter = { "seller._id": creatorId, $or: [{ status: "approved" }, { status: { $exists: false } }] };
    const [items, total] = await Promise.all([
        db.collection("products").find(filter, { projection: { digitalFileId: 0, digitalFileName: 0 } }).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
        db.collection("products").countDocuments(filter),
    ]);
    res.json(ok(items, undefined, { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) }));
}));
