import { Router } from "express";
import { asyncHandler } from "../../src/utilities/async-handler.js";
import { ok } from "../../src/utilities/api-response.js";
import { connectToMongoDB } from "../../src/config/database/db.js";
import { verifyAdmin, verifyBuyer, verifySeller } from "../../src/middleware/auth.js";
export const dashboardRouter = Router();
dashboardRouter.get("/buyer/summary", verifyBuyer, asyncHandler(async (req, res) => {
    const db = await connectToMongoDB();
    const buyerId = req.auth.id;
    const [orders, reviews] = await Promise.all([
        db.collection("orders").find({ buyerId, paymentStatus: "paid" }).toArray(),
        db.collection("reviews").countDocuments({ userId: buyerId }),
    ]);
    const totalSpent = orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    res.json(ok({ purchases: orders.length, totalSpent, downloadableProducts: orders.length, reviews }));
}));
dashboardRouter.get("/seller/summary", verifySeller, asyncHandler(async (req, res) => {
    const db = await connectToMongoDB();
    const sellerId = req.auth.id;
    const [products, paidOrders] = await Promise.all([
        db.collection("products").find({ "seller._id": sellerId }).project({ status: 1, name: 1, price: 1 }).toArray(),
        db.collection("orders").find({ "items.sellerId": sellerId, paymentStatus: "paid" }).toArray(),
    ]);
    const gross = paidOrders.reduce((sum, o) => sum + (Array.isArray(o.items) ? o.items.filter((i) => i.sellerId === sellerId).reduce((s, i) => s + (Number(i.price) || 0), 0) : 0), 0);
    res.json(ok({
        totalProducts: products.length,
        pendingProducts: products.filter((p) => p.status === "pending").length,
        totalSales: paidOrders.length,
        grossRevenue: Math.round(gross * 100) / 100,
        commission: Math.round(gross * 0.1 * 100) / 100,
        netRevenue: Math.round(gross * 0.9 * 100) / 100,
    }));
}));
dashboardRouter.get("/admin/summary", verifyAdmin, asyncHandler(async (_req, res) => {
    const db = await connectToMongoDB();
    const [users, products, orders, payments, applications] = await Promise.all([
        db.collection("user").countDocuments({}),
        db.collection("products").countDocuments({}),
        db.collection("orders").countDocuments({}),
        db.collection("payments").countDocuments({}),
        db.collection("sellerapplications").countDocuments({ status: "pending" }),
    ]);
    res.json(ok({ users, products, orders, payments, pendingSellerApplications: applications }));
}));
