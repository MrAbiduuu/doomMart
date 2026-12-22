import { ObjectId } from "mongodb";
import { collection } from "../../src/config/database/db.ts";
import type { Product } from "./products.model.ts";

const productsCollection = collection.collection<Product>("products");

const getAllProducts = async (): Promise<Product[]> => {
  const products = await productsCollection.find().toArray();
  return products;
};

const getProductById = async (id: string): Promise<Product | null> => {
  if (ObjectId.isValid(id)) {
    const product = await productsCollection.findOne({ _id: new ObjectId(id) });
    if (product) return product;
  }

  return productsCollection.findOne({ slug: id });
};

export default {
  getAllProducts,
  getProductById,
};
