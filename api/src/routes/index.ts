import { Router } from "express";
import { healthRouter } from "../../modules/health/health.routes.ts";
import { productsRouter } from "../../modules/products/products.routes.ts";

const router = Router();
router.use("/health", healthRouter);
router.use("/products", productsRouter);

export default router;
