import { Router } from "express";
import { asyncHandler } from "../../src/utilities/async-handler.js";
import { ok } from "../../src/utilities/api-response.js";
import { connectToMongoDB } from "../../src/config/database/db.js";
import { verifySeller } from "../../src/middleware/auth.js";
export const earningsRouter = Router();
earningsRouter.use(verifySeller);
earningsRouter.get("/", asyncHandler(async (req, res) => {
    const db = await connectToMongoDB();
    const sellerId = req.auth.id;
    const orders = await db.collection("orders").find({ "items.sellerId": sellerId, paymentStatus: "paid" }).sort({ createdAt: -1 }).toArray();
    const rows = orders.flatMap((o) => (Array.isArray(o.items) ? o.items : []).filter((i) => i.sellerId === sellerId).map((i) => {
        const gross = Number(i.price) || 0;
        const commission = Math.round(gross * 0.1 * 100) / 100;
        const net = Math.round((gross - commission) * 100) / 100;
        return { orderId: o.orderId || String(o._id), productId: i.productId, productName: i.productName || i.name, gross, commission, net, createdAt: o.createdAt };
    }));
    const gross = rows.reduce((s, r) => s + r.gross, 0);
    const commission = Math.round(gross * 0.1 * 100) / 100;
    res.json(ok({ gross: Math.round(gross * 100) / 100, commission, net: Math.round((gross - commission) * 100) / 100, sales: rows.length, items: rows }));
}));
