import { asyncHandler } from "../../src/utilities/async-handler.js";
import { HttpError } from "../../src/utilities/http-error.js";
import { clampInt, param } from "../../src/utilities/request.js";
import { ok } from "../../src/utilities/api-response.js";
import productsService, { parseProductMultipart } from "./products.service.js";
const getAllProducts = asyncHandler(async (req, res) => {
    const page = clampInt(req.query.page, 1, 1, 500);
    const limit = clampInt(req.query.limit, 20, 1, 100);
    const result = await productsService.listPublicProducts({
        q: typeof req.query.q === "string" ? req.query.q : undefined,
        category: typeof req.query.category === "string" ? req.query.category : undefined,
        minPrice: typeof req.query.minPrice === "string" ? Number(req.query.minPrice) : undefined,
        maxPrice: typeof req.query.maxPrice === "string" ? Number(req.query.maxPrice) : undefined,
        fileType: typeof req.query.fileType === "string" ? req.query.fileType : undefined,
        sort: typeof req.query.sort === "string" ? req.query.sort : undefined,
        page,
        limit,
    });
    res.json(ok(result.items, undefined, { page, limit, total: result.total, totalPages: Math.max(1, Math.ceil(result.total / limit)) }));
});
const getFeaturedProducts = asyncHandler(async (req, res) => {
    const limit = clampInt(req.query.limit, 6, 1, 24);
    res.json(ok(await productsService.listFeatured(limit)));
});
const getTrendingProducts = asyncHandler(async (req, res) => {
    const limit = clampInt(req.query.limit, 8, 1, 24);
    res.json(ok(await productsService.listTrending(limit)));
});
const getRecentProducts = asyncHandler(async (req, res) => {
    const limit = clampInt(req.query.limit, 8, 1, 24);
    res.json(ok(await productsService.listRecent(limit)));
});
const getProductById = asyncHandler(async (req, res) => {
    const product = await productsService.getProductById(param(req, "id"));
    if (!product)
        throw new HttpError(404, "Product not found.");
    res.json(ok(product));
});
const getProductBySlug = asyncHandler(async (req, res) => {
    const product = await productsService.getProductBySlug(param(req, "slug"));
    if (!product)
        throw new HttpError(404, "Product not found.");
    res.json(ok(product));
});
const createProduct = asyncHandler(async (req, res) => {
    const sellerId = req.auth?.id;
    const sellerName = req.auth?.name || req.auth?.email || "DoomMart Seller";
    if (!sellerId)
        throw new HttpError(401, "Authentication required.");
    if (!Buffer.isBuffer(req.body))
        throw new HttpError(400, "A multipart product form is required.");
    const { fields, upload } = parseProductMultipart(req.body, req.header("content-type") || "");
    const name = fields.get("name")?.trim() || "";
    const category = fields.get("category")?.trim() || "";
    const shortDescription = fields.get("shortDescription")?.trim() || "";
    const description = fields.get("description")?.trim() || "";
    const fileType = fields.get("fileType")?.trim() || "";
    const price = Number(fields.get("price")?.trim() || "");
    if (!name || !category || !shortDescription || !description || !fileType || !Number.isFinite(price) || price < 0) {
        throw new HttpError(400, "Complete all required product fields with a valid price.");
    }
    if (!upload || upload.name !== "digitalFile" || upload.data.length === 0) {
        throw new HttpError(400, "Choose a non-empty digital product file.");
    }
    const product = await productsService.createProduct({
        name, category, shortDescription, description, price, fileType,
        imageURL: fields.get("imageURL")?.trim() || undefined,
        tags: (fields.get("tags") || "").split(",").map((t) => t.trim()).filter(Boolean).slice(0, 30),
        sellerId, sellerName,
        fileName: upload.filename,
        contentType: upload.contentType,
        file: upload.data,
    });
    const publicProduct = { ...product };
    delete publicProduct.digitalFileId;
    delete publicProduct.digitalFileName;
    res.status(201).json(ok(publicProduct, "Product created."));
});
const adminUpdateStatus = asyncHandler(async (req, res) => {
    const status = typeof req.body?.status === "string" ? String(req.body.status) : "";
    const reason = typeof req.body?.reason === "string" ? String(req.body.reason) : undefined;
    const product = await productsService.adminUpdateStatus(param(req, "id"), status, reason, {
        id: req.auth?.id || "admin",
        name: req.auth?.name || req.auth?.email || "Admin",
    });
    if (!product)
        throw new HttpError(404, "Product not found.");
    res.json(ok(product, "Product status updated."));
});
export default { getAllProducts, getFeaturedProducts, getTrendingProducts, getRecentProducts, getProductById, getProductBySlug, createProduct, adminUpdateStatus };
