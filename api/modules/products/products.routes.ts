import { Router } from "express";
import express from "express";
import productsController from "./products.controller.ts";

export const productsRouter = Router();
productsRouter.get("/", productsController.getAllProducts);
productsRouter.post("/", express.raw({ type: "multipart/form-data", limit: "100mb" }), productsController.createProduct);
productsRouter.get("/:id", productsController.getProductById);
