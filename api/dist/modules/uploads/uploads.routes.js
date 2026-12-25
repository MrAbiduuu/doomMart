import { Router } from "express";
import { ok } from "../../src/utilities/api-response.js";
import { verifySeller } from "../../src/middleware/auth.js";
export const uploadsRouter = Router();
uploadsRouter.use(verifySeller);
// Stage 06/07 contract placeholders: real private S3-compatible upload flow is not wired in this Express API yet.
// The current working upload path is POST /api/v1/products (seller, multipart) which stores private files in MongoDB GridFS.
uploadsRouter.post("/product-file", (_req, res) => {
    res.status(501).json({ success: false, message: "Direct upload endpoint not implemented. Use POST /api/v1/products with multipart form-data; files are stored privately in GridFS." });
});
uploadsRouter.post("/product-images", (_req, res) => {
    res.status(501).json({ success: false, message: "Image upload endpoint not implemented. Provide imageURL when creating a product, or use the web upload flow." });
});
uploadsRouter.post("/confirm", (_req, res) => {
    res.json(ok({ confirmed: false }, "Upload confirmation is not required for the current GridFS-backed product upload flow."));
});
