import { Router } from "express";
import { GridFSBucket, ObjectId } from "mongodb";
import { asyncHandler } from "../../src/utilities/async-handler.ts";
import { ok } from "../../src/utilities/api-response.ts";
import { HttpError } from "../../src/utilities/http-error.ts";
import { param } from "../../src/utilities/request.ts";
import { connectToMongoDB } from "../../src/config/database/db.ts";
import { verifyBuyer } from "../../src/middleware/auth.ts";

export const downloadsRouter = Router();
downloadsRouter.use(verifyBuyer);

function paidStatuses() {
  return ["paid", "succeeded", "complete", "completed"];
}

downloadsRouter.get("/me", asyncHandler(async (req, res) => {
  const db = await connectToMongoDB();
  const orders = await db.collection("orders").find({ buyerId: req.auth!.id, $or: [{ paymentStatus: { $in: paidStatuses() } }, { status: { $in: paidStatuses() } }] } as any).sort({ createdAt: -1 }).toArray();
  const productIds = Array.from(new Set(orders.flatMap((o: any) => Array.isArray(o.items) ? o.items.map((i: any) => String(i.productId || "")) : [String(o.productId || "")]).filter(Boolean)));
  const products = productIds.length ? await db.collection("products").find({ $or: [{ _id: { $in: productIds.filter(ObjectId.isValid).map((id) => new ObjectId(id)) } }, { _id: { $in: productIds } as any }] } as any).project({ name: 1, imageURL: 1, digitalFileName: 1, fileType: 1 }).toArray() : [];
  res.json(ok(products.map((p: any) => ({ productId: String(p._id), name: p.name, imageURL: p.imageURL || null, fileType: p.fileType || null, fileName: p.digitalFileName || null }))));
}));

downloadsRouter.post("/:productId/link", asyncHandler(async (req, res) => {
  const productId = param(req, "productId");
  const db = await connectToMongoDB();
  const order = await db.collection("orders").findOne({ buyerId: req.auth!.id, $or: [{ "items.productId": productId }, { productId }], $and: [{ $or: [{ paymentStatus: { $in: paidStatuses() } }, { status: { $in: paidStatuses() } }] }] } as any);
  if (!order) throw new HttpError(403, "A paid order is required to download this product.");
  // The web app currently serves private GridFS downloads; API returns the web download endpoint as the controlled link.
  const web = (process.env.DOOMMART_WEB_URL || "http://localhost:3000").replace(/\/$/, "");
  res.json(ok({ url: `${web}/api/downloads/${encodeURIComponent(productId)}`, expiresInSeconds: 300, note: "Download is served by the web app with ownership verification; S3 short-lived URL migration is tracked separately." }));
}));

downloadsRouter.get("/:productId", asyncHandler(async (req, res) => {
  const productId = param(req, "productId");
  const db = await connectToMongoDB();
  const order = await db.collection("orders").findOne({ buyerId: req.auth!.id, $or: [{ "items.productId": productId }, { productId }], $and: [{ $or: [{ paymentStatus: { $in: paidStatuses() } }, { status: { $in: paidStatuses() } }] }] } as any);
  if (!order) throw new HttpError(403, "A paid order is required to download this product.");
  const product = await db.collection("products").findOne(ObjectId.isValid(productId) ? { _id: new ObjectId(productId) } as any : { slug: productId } as any);
  const fileId = (product as any)?.digitalFileId;
  if (!fileId) throw new HttpError(404, "Digital file not found.");
  const bucket = new GridFSBucket(db, { bucketName: "privateProductFiles" });
  const oid = typeof fileId === "string" ? new ObjectId(fileId) : fileId;
  const [file] = await bucket.find({ _id: oid }).limit(1).toArray();
  if (!file) throw new HttpError(404, "Digital file not found.");
  res.setHeader("Content-Type", (file as any).metadata?.contentType || "application/octet-stream");
  res.setHeader("Content-Disposition", `attachment; filename="${String(file.filename || "download").replace(/"/g, "")}"`);
  bucket.openDownloadStream(oid).pipe(res);
}));
