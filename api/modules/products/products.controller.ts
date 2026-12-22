import { timingSafeEqual } from "node:crypto";
import type { Request, Response } from "express";
import productsService, { parseProductMultipart } from "./products.service.ts";

const getAllProducts = async (_req: Request, res: Response) => {
  const products = await productsService.getAllProducts();
  res.json(products);
};

const getProductById = async (req: Request, res: Response) => {
  const rawId = req.params.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;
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

const createProduct = async (req: Request, res: Response) => {
  const expectedKey = process.env.SELLER_API_KEY;
  const receivedKey = req.header("x-doommart-seller-key") || "";
  if (!expectedKey || expectedKey.length !== receivedKey.length || !timingSafeEqual(Buffer.from(expectedKey), Buffer.from(receivedKey))) {
    res.status(401).json({ message: "Unauthorized seller product request." });
    return;
  }

  const sellerId = req.header("x-seller-id")?.trim();
  const sellerName = req.header("x-seller-name")?.trim();
  if (!sellerId || !sellerName) {
    res.status(400).json({ message: "Seller identity is required." });
    return;
  }
  if (!Buffer.isBuffer(req.body)) {
    res.status(400).json({ message: "A multipart product form is required." });
    return;
  }

  try {
    const { fields, upload } = parseProductMultipart(req.body, req.header("content-type") || "");
    const name = fields.get("name")?.trim() || "";
    const category = fields.get("category")?.trim() || "";
    const shortDescription = fields.get("shortDescription")?.trim() || "";
    const description = fields.get("description")?.trim() || "";
    const fileType = fields.get("fileType")?.trim() || "";
    const priceText = fields.get("price")?.trim() || "";
    const price = Number(priceText);
    const imageURL = fields.get("imageURL")?.trim() || undefined;
    if (!name || !category || !shortDescription || !description || !fileType || !priceText || !Number.isFinite(price) || price < 0) {
      res.status(400).json({ message: "Complete all required product fields with a valid price." });
      return;
    }
    if (imageURL) {
      try {
        const parsed = new URL(imageURL);
        if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error("Unsupported protocol");
      } catch {
        res.status(400).json({ message: "Thumbnail URL must be a valid HTTP or HTTPS URL." });
        return;
      }
    }
    if (!upload || upload.name !== "digitalFile" || upload.data.length === 0) {
      res.status(400).json({ message: "Choose a non-empty digital product file." });
      return;
    }
    const product = await productsService.createProduct({
      name,
      category,
      shortDescription,
      description,
      price,
      fileType,
      imageURL,
      tags: (fields.get("tags") || "").split(",").map((tag) => tag.trim()).filter(Boolean).slice(0, 30),
      sellerId,
      sellerName,
      fileName: upload.filename,
      contentType: upload.contentType,
      file: upload.data,
    });
    const { digitalFileId: _privateFileId, digitalFileName: _privateFileName, ...publicProduct } = product;
    res.status(201).json({ message: "Product created.", product: publicProduct });
  } catch (error) {
    res.status(400).json({ message: error instanceof Error ? error.message : "Could not create the product." });
  }
};

export default { getAllProducts, getProductById, createProduct };
