import { Router } from "express";
import { asyncHandler } from "../../src/utilities/async-handler.ts";
import { ok } from "../../src/utilities/api-response.ts";
import { HttpError } from "../../src/utilities/http-error.ts";
import { param, userIdFilter } from "../../src/utilities/request.ts";
import { connectToMongoDB } from "../../src/config/database/db.ts";
import { verifySeller } from "../../src/middleware/auth.ts";

export const sellersRouter = Router();

sellersRouter.get("/me", verifySeller, asyncHandler(async (req, res) => {
  const db = await connectToMongoDB();
  const seller = await db.collection("users").findOne(userIdFilter(req.auth!.id), { projection: { name: 1, email: 1, image: 1, bio: 1, role: 1, storeName: 1, storeDescription: 1 } });
  if (!seller) throw new HttpError(404, "Seller not found.");
  res.json(ok({ ...seller, _id: String(seller._id) }));
}));

sellersRouter.patch("/me", verifySeller, asyncHandler(async (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const $set: Record<string, unknown> = { updatedAt: new Date() };
  if (typeof body.name === "string" && body.name.trim()) $set.name = body.name.trim().slice(0, 120);
  if (typeof body.bio === "string") $set.bio = body.bio.trim().slice(0, 1000);
  if (typeof body.storeName === "string") $set.storeName = body.storeName.trim().slice(0, 120);
  if (typeof body.storeDescription === "string") $set.storeDescription = body.storeDescription.trim().slice(0, 2000);
  const db = await connectToMongoDB();
  await db.collection("users").updateOne(userIdFilter(req.auth!.id), { $set });
  const seller = await db.collection("users").findOne(userIdFilter(req.auth!.id), { projection: { name: 1, email: 1, image: 1, bio: 1, role: 1, storeName: 1, storeDescription: 1 } });
  res.json(ok(seller ? { ...seller, _id: String(seller._id) } : null, "Seller profile updated."));
}));

sellersRouter.get("/:sellerId", asyncHandler(async (req, res) => {
  const db = await connectToMongoDB();
  const seller = await db.collection("users").findOne(userIdFilter(param(req, "sellerId")), { projection: { name: 1, image: 1, bio: 1, role: 1, storeName: 1, storeDescription: 1, createdAt: 1 } });
  if (!seller || !["seller", "admin"].includes(String(seller.role))) throw new HttpError(404, "Seller not found.");
  res.json(ok({ ...seller, _id: String(seller._id) }));
}));
