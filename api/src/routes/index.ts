import { Router } from "express";
import { adminRouter } from "../../modules/admin/admin.routes.ts";
import { healthRouter } from "../../modules/health/health.routes.ts";
import { productsRouter } from "../../modules/products/products.routes.ts";

const router = Router();
router.use("/health", healthRouter);
router.use("/products", productsRouter);
router.use("/admin", adminRouter);

export default router;
