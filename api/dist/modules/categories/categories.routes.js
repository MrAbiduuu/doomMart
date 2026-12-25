import { Router } from "express";
import { asyncHandler } from "../../src/utilities/async-handler.js";
import { ok } from "../../src/utilities/api-response.js";
import { connectToMongoDB } from "../../src/config/database/db.js";
export const categoriesRouter = Router();
// Config/derived endpoint: active categories come from approved products (no new business collection).
categoriesRouter.get("/", asyncHandler(async (_req, res) => {
    const db = await connectToMongoDB();
    const categories = await db.collection("products").distinct("category", {
        $or: [{ status: "approved" }, { status: { $exists: false } }],
        category: { $type: "string", $nin: ["", null] },
    });
    res.json(ok(categories.filter(Boolean).sort((a, b) => a.localeCompare(b))));
}));
