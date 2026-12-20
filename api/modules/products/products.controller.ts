import type { Request, Response } from "express";
import productsService from "./products.service.ts";

const getAllProducts = async (req: Request, res: Response) => {
  const products = productsService.getAllProducts();
  res.send(products);
};

export default {
  getAllProducts,
};
