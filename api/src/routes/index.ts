import { Router } from "express";
import { healthRouter } from "../../modules/health/health.routes.ts";

const router = Router();
router.use("/health", healthRouter);

export default router;
