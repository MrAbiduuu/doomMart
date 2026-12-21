import { collection } from "../../src/config/database/db.ts";
import type { Product } from "./products.model.ts";

const productsCollection = collection.collection<Product>("products");

const getAllProducts = async (): Promise<Product[]> => {
  const products = await productsCollection.find().toArray();
  return products;
};

export default {
  getAllProducts,
};
