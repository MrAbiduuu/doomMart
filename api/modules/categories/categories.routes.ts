import { Router } from "express";
import { asyncHandler } from "../../src/utilities/async-handler.ts";
import { ok } from "../../src/utilities/api-response.ts";
import { connectToMongoDB } from "../../src/config/database/db.ts";

export const categoriesRouter = Router();

// Config/derived endpoint: active categories come from approved products (no new business collection).
categoriesRouter.get("/", asyncHandler(async (_req, res) => {
  const db = await connectToMongoDB();
  const categories = await db.collection("products").distinct("category", {
    $or: [{ status: "approved" }, { status: { $exists: false } }],
    category: { $type: "string", $nin: ["", null] },
  });
  res.json(ok((categories as string[]).filter(Boolean).sort((a, b) => a.localeCompare(b))));
}));
