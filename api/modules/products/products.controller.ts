import type { Request, Response } from "express";
import productsService from "./products.service.ts";

const getAllProducts = async (_req: Request, res: Response) => {
  const products = await productsService.getAllProducts();
  res.json(products);
};

const getProductById = async (req: Request, res: Response) => {
  const { id } = req.params;
  if (!id) {
    res.status(400).json({ message: "Product id is required." });
    return;
  }

  const product = await productsService.getProductById(id);
  if (!product) {
    res.status(404).json({ message: "Product not found." });
    return;
  }

  res.json(product);
};

export default {
  getAllProducts,
  getProductById,
};
