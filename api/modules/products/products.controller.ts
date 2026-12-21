import type { Request, Response } from "express";
import productsService from "./products.service.ts";

const getAllProducts = async (_req: Request, res: Response) => {
  const products = await productsService.getAllProducts();
  res.json(products);
};

export default {
  getAllProducts,
};
