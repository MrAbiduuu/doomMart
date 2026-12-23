import { Router } from "express";
import { adminRouter } from "../../modules/admin/admin.routes.ts";
import { aiRouter } from "../../modules/ai/ai.routes.ts";
import { checkoutRouter } from "../../modules/checkout/checkout.routes.ts";
import { healthRouter } from "../../modules/health/health.routes.ts";
import { productsRouter } from "../../modules/products/products.routes.ts";

const router = Router();
router.use("/health", healthRouter);
router.use("/products", productsRouter);
router.use("/checkout", checkoutRouter);
router.use("/admin", adminRouter);
router.use("/ai", aiRouter);

export default router;