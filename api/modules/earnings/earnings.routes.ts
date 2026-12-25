import { Router } from "express";
import { asyncHandler } from "../../src/utilities/async-handler.ts";
import { ok } from "../../src/utilities/api-response.ts";
import { connectToMongoDB } from "../../src/config/database/db.ts";
import { verifySeller } from "../../src/middleware/auth.ts";

export const earningsRouter = Router();
earningsRouter.use(verifySeller);

earningsRouter.get("/", asyncHandler(async (req, res) => {
  const db = await connectToMongoDB();
  const sellerId = req.auth!.id;
  const orders = await db.collection("orders").find({ "items.sellerId": sellerId, paymentStatus: "paid" }).sort({ createdAt: -1 }).toArray();
  const rows = orders.flatMap((o: any) => (Array.isArray(o.items) ? o.items : []).filter((i: any) => i.sellerId === sellerId).map((i: any) => {
    const gross = Number(i.price) || 0;
    const commission = Math.round(gross * 0.1 * 100) / 100;
    const net = Math.round((gross - commission) * 100) / 100;
    return { orderId: o.orderId || String(o._id), productId: i.productId, productName: i.productName || i.name, gross, commission, net, createdAt: o.createdAt };
  }));
  const gross = rows.reduce((s: number, r: any) => s + r.gross, 0);
  const commission = Math.round(gross * 0.1 * 100) / 100;
  res.json(ok({ gross: Math.round(gross * 100) / 100, commission, net: Math.round((gross - commission) * 100) / 100, sales: rows.length, items: rows }));
}));
