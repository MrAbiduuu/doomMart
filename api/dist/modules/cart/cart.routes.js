import { Router } from "express";
import { asyncHandler } from "../../src/utilities/async-handler.js";
import { ok } from "../../src/utilities/api-response.js";
import { HttpError } from "../../src/utilities/http-error.js";
import { param, userIdFilter } from "../../src/utilities/request.js";
import { connectToMongoDB } from "../../src/config/database/db.js";
import { verifyBuyer } from "../../src/middleware/auth.js";
export const cartRouter = Router();
cartRouter.use(verifyBuyer);
async function readCart(userId) {
    const db = await connectToMongoDB();
    const user = await db.collection("user").findOne(userIdFilter(userId), { projection: { cart: 1 } });
    const raw = Array.isArray(user?.cart) ? user.cart : [];
    const entries = raw
        .map((item) => ({ productId: String(item?.productId || "").trim(), addedAt: item?.addedAt instanceof Date ? item.addedAt : new Date() }))
        .filter((i) => i.productId);
    return { db, entries };
}
cartRouter.get("/", asyncHandler(async (req, res) => {
    const { db, entries } = await readCart(req.auth.id);
    const ids = entries.map((e) => e.productId);
    const products = ids.length ? await db.collection("products").find({ $or: [{ _id: { $in: ids } }, { slug: { $in: ids } }] }).project({ name: 1, price: 1, imageURL: 1, category: 1, status: 1, "seller.name": 1 }).toArray() : [];
    const byId = new Map(products.map((p) => [String(p._id), p]));
    const bySlug = new Map(products.map((p) => [String(p.slug || ""), p]));
    const items = entries.map((e) => {
        const p = byId.get(e.productId) || bySlug.get(e.productId);
        return {
            productId: e.productId,
            name: p?.name || "Unavailable product",
            price: typeof p?.price === "number" ? p.price : null,
            image: typeof p?.imageURL === "string" ? p.imageURL : null,
            category: p?.category || null,
            sellerName: p?.seller?.name || null,
            available: Boolean(p) && (p.status === "approved" || !p.status),
            addedAt: e.addedAt.toISOString(),
        };
    });
    const subtotal = items.reduce((s, i) => s + (i.available && typeof i.price === "number" ? i.price : 0), 0);
    res.json(ok({ items, count: items.length, subtotal: Math.round(subtotal * 100) / 100 }));
}));
cartRouter.post("/items", asyncHandler(async (req, res) => {
    const productId = typeof req.body?.productId === "string" ? req.body.productId.trim() : "";
    if (!productId)
        throw new HttpError(400, "A product is required.");
    const { db, entries } = await readCart(req.auth.id);
    if (entries.some((e) => e.productId === productId))
        throw new HttpError(409, "This product is already in your cart.");
    const product = await db.collection("products").findOne({ $or: [{ _id: productId }, { slug: productId }] });
    if (!product)
        throw new HttpError(404, "Product not found.");
    await db.collection("user").updateOne(userIdFilter(req.auth.id), { $set: { cart: [...entries, { productId, addedAt: new Date() }], updatedAt: new Date() } });
    res.status(201).json(ok({ productId }, "Added to cart."));
}));
cartRouter.delete("/items/:productId", asyncHandler(async (req, res) => {
    const productId = param(req, "productId");
    const { db, entries } = await readCart(req.auth.id);
    await db.collection("user").updateOne(userIdFilter(req.auth.id), { $set: { cart: entries.filter((e) => e.productId !== productId), updatedAt: new Date() } });
    res.json(ok({ productId }, "Removed from cart."));
}));
cartRouter.delete("/", asyncHandler(async (req, res) => {
    const db = await connectToMongoDB();
    await db.collection("user").updateOne(userIdFilter(req.auth.id), { $set: { cart: [], updatedAt: new Date() } });
    res.json(ok({ cleared: true }, "Cart cleared."));
}));
