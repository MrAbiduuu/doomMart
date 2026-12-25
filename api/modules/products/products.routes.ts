import { Router } from "express";
import express from "express";
import productsController from "./products.controller.ts";
import { verifyAdmin, verifySeller } from "../../src/middleware/auth.ts";

export const productsRouter = Router();

// Public/catalog
productsRouter.get("/", productsController.getAllProducts);
productsRouter.get("/featured", productsController.getFeaturedProducts);
productsRouter.get("/trending", productsController.getTrendingProducts);
productsRouter.get("/recent", productsController.getRecentProducts);
productsRouter.get("/slug/:slug", productsController.getProductBySlug);
productsRouter.get("/:id", productsController.getProductById);

// Seller-owned product management (API) - keep POST / for existing web client compatibility
productsRouter.post("/", verifySeller, express.raw({ type: "multipart/form-data", limit: "100mb" }), productsController.createProduct);
productsRouter.post("/seller", verifySeller, express.raw({ type: "multipart/form-data", limit: "100mb" }), productsController.createProduct);

// Admin moderation
productsRouter.patch("/admin/:id/status", verifyAdmin, express.json({ limit: "100kb" }), productsController.adminUpdateStatus);
