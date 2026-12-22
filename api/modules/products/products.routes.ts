import { Router } from "express";
import productsController from "./products.controller.ts";

export const productsRouter = Router();
productsRouter.get("/", productsController.getAllProducts);
productsRouter.get("/:id", productsController.getProductById);
