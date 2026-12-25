import express, { Router } from "express";
import adminController from "./admin.controller.ts";
import { listUsers } from "./admin.users.ts";
import { requireAdmin } from "./admin.middleware.ts";

export const adminRouter = Router();

adminRouter.use(express.json({ limit: "100kb" }));
adminRouter.use(requireAdmin);

adminRouter.get("/users", listUsers);
adminRouter.patch("/products/:id/status", adminController.updateProductStatus);
adminRouter.patch("/products/:id/archive", adminController.archiveProduct);
adminRouter.delete("/products/:id", adminController.deleteProduct);
