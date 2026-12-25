import { GridFSBucket, ObjectId, type Filter, type Sort } from "mongodb";
import { connectToMongoDB } from "../../src/config/database/db.ts";
import { HttpError } from "../../src/utilities/http-error.ts";
import { asObjectId } from "../../src/utilities/request.ts";
import type { Product } from "./products.model.ts";

type NewProduct = {
  name: string;
  category: string;
  shortDescription: string;
  description: string;
  price: number;
  fileType: string;
  imageURL?: string;
  tags: string[];
  sellerId: string;
  sellerName: string;
  fileName: string;
  contentType: string;
  file: Buffer;
};

type MultipartValues = Map<string, string>;
type MultipartUpload = { name: string; filename: string; contentType: string; data: Buffer };

const PUBLIC_PRODUCT_PROJECTION = { digitalFileId: 0, digitalFileName: 0 } as const;
const PUBLIC_FILTER: Filter<Product> = { $or: [{ status: "approved" }, { status: { $exists: false } }] };

async function productsCollection() {
  const db = await connectToMongoDB();
  return db.collection<Product>("products");
}

async function privateBucket() {
  const db = await connectToMongoDB();
  return new GridFSBucket(db, { bucketName: "privateProductFiles" });
}

export function parseProductMultipart(body: Buffer, contentType: string): { fields: MultipartValues; upload: MultipartUpload | null } {
  const boundary = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(contentType)?.slice(1).find(Boolean)?.trim();
  if (!boundary) throw new Error("Multipart boundary is missing.");

  const delimiter = Buffer.from(`--${boundary}`);
  const fields: MultipartValues = new Map();
  let upload: MultipartUpload | null = null;
  let position = body.indexOf(delimiter);

  while (position !== -1) {
    position += delimiter.length;
    if (body.subarray(position, position + 2).toString() === "--") break;
    if (body.subarray(position, position + 2).toString() === "\r\n") position += 2;
    const next = body.indexOf(delimiter, position);
    if (next === -1) break;
    let part = body.subarray(position, next);
    if (part.subarray(-2).toString() === "\r\n") part = part.subarray(0, -2);
    const headerEnd = part.indexOf(Buffer.from("\r\n\r\n"));
    if (headerEnd < 0) { position = next; continue; }

    const headerText = part.subarray(0, headerEnd).toString("utf8");
    const disposition = /content-disposition:\s*form-data;([^\r\n]+)/i.exec(headerText)?.[1] ?? "";
    const fieldName = /name="([^"]+)"/i.exec(disposition)?.[1];
    const filename = /filename="([^"]*)"/i.exec(disposition)?.[1];
    const data = part.subarray(headerEnd + 4);
    if (fieldName && filename !== undefined) {
      const contentTypeValue = /content-type:\s*([^\r\n]+)/i.exec(headerText)?.[1]?.trim() || "application/octet-stream";
      if (filename) upload = { name: fieldName, filename, contentType: contentTypeValue, data };
    } else if (fieldName) {
      fields.set(fieldName, data.toString("utf8"));
    }
    position = next;
  }
  return { fields, upload };
}

function sortFor(value?: string): Sort {
  switch (value) {
    case "price_asc": return { price: 1, createdAt: -1 };
    case "price_desc": return { price: -1, createdAt: -1 };
    case "rating": return { rating: -1, reviewCount: -1, createdAt: -1 };
    case "popular":
    case "trending": return { totalSales: -1, rating: -1, createdAt: -1 };
    case "oldest": return { createdAt: 1 };
    case "recent":
    default: return { createdAt: -1 };
  }
}

const listPublicProducts = async (opts: { q?: string; category?: string; minPrice?: number; maxPrice?: number; fileType?: string; sort?: string; page: number; limit: number; }) => {
  const products = await productsCollection();
  const filter: Filter<Product> = { ...PUBLIC_FILTER };
  if (opts.q?.trim()) {
    const escaped = opts.q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\$&");
    const rx = new RegExp(escaped, "i");
    filter.$and = [...(filter.$and ?? []), { $or: [{ name: rx }, { description: rx }, { shortDescription: rx }, { tags: rx }, { category: rx }] }];
  }
  if (opts.category?.trim()) filter.category = opts.category.trim();
  if (opts.fileType?.trim()) filter.fileType = opts.fileType.trim().toUpperCase();
  if (Number.isFinite(opts.minPrice) || Number.isFinite(opts.maxPrice)) {
    filter.price = {
      ...(Number.isFinite(opts.minPrice) ? { $gte: opts.minPrice } : {}),
      ...(Number.isFinite(opts.maxPrice) ? { $lte: opts.maxPrice } : {}),
    } as any;
  }
  const [items, total] = await Promise.all([
    products.find(filter, { projection: PUBLIC_PRODUCT_PROJECTION }).sort(sortFor(opts.sort)).skip((opts.page - 1) * opts.limit).limit(opts.limit).toArray(),
    products.countDocuments(filter),
  ]);
  return { items, total };
};

const listFeatured = async (limit: number) => {
  const products = await productsCollection();
  return products.find({ ...PUBLIC_FILTER, isFeatured: true } as Filter<Product>, { projection: PUBLIC_PRODUCT_PROJECTION }).sort({ createdAt: -1 }).limit(limit).toArray();
};

const listTrending = async (limit: number) => {
  const products = await productsCollection();
  return products.find(PUBLIC_FILTER, { projection: PUBLIC_PRODUCT_PROJECTION }).sort({ totalSales: -1, rating: -1, createdAt: -1 }).limit(limit).toArray();
};

const listRecent = async (limit: number) => {
  const products = await productsCollection();
  return products.find(PUBLIC_FILTER, { projection: PUBLIC_PRODUCT_PROJECTION }).sort({ createdAt: -1 }).limit(limit).toArray();
};

const getAllProducts = async (): Promise<Product[]> => {
  const products = await productsCollection();
  return products.find(PUBLIC_FILTER, { projection: PUBLIC_PRODUCT_PROJECTION }).toArray();
};

const getProductById = async (id: string): Promise<Product | null> => {
  const products = await productsCollection();
  const objectId = asObjectId(id);
  if (objectId) {
    const product = await products.findOne({ _id: objectId, ...PUBLIC_FILTER } as Filter<Product>, { projection: PUBLIC_PRODUCT_PROJECTION });
    if (product) return product;
  }
  return products.findOne({ slug: id, ...PUBLIC_FILTER } as Filter<Product>, { projection: PUBLIC_PRODUCT_PROJECTION });
};

const getProductBySlug = async (slug: string): Promise<Product | null> => {
  const products = await productsCollection();
  return products.findOne({ slug, ...PUBLIC_FILTER } as Filter<Product>, { projection: PUBLIC_PRODUCT_PROJECTION });
};

const createProduct = async (input: NewProduct): Promise<Product> => {
  const bucket = await privateBucket();
  const fileId = new ObjectId();
  const stream = bucket.openUploadStream(input.fileName, {
    id: fileId,
    metadata: { sellerId: input.sellerId, purpose: "digital-product", contentType: input.contentType },
  });
  await new Promise<void>((resolve, reject) => {
    stream.once("error", reject);
    stream.once("finish", resolve);
    stream.end(input.file);
  });

  const productId = new ObjectId();
  const product: Product = {
    _id: productId,
    name: input.name,
    slug: `${input.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${productId.toHexString().slice(-8)}`,
    category: input.category,
    fileType: input.fileType.toUpperCase(),
    description: input.description,
    shortDescription: input.shortDescription,
    price: input.price,
    rating: 0,
    reviewCount: 0,
    imageURL: input.imageURL,
    imageAlt: input.name,
    isFeatured: false,
    status: "approved",
    tags: input.tags,
    seller: { _id: input.sellerId, name: input.sellerName },
    digitalFileId: fileId,
    digitalFileName: input.fileName,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const products = await productsCollection();
  try {
    await products.insertOne(product);
  } catch (error) {
    await bucket.delete(fileId).catch(() => undefined);
    throw error;
  }
  return product;
};

const adminUpdateStatus = async (id: string, status: string, reason: string | undefined, admin: { id: string; name: string }) => {
  const allowed = ["approved", "pending", "rejected", "archived"];
  if (!allowed.includes(status)) throw new HttpError(400, "A valid product status is required.");
  if (status === "rejected" && !reason?.trim()) throw new HttpError(400, "A rejection reason is required.");
  const products = await productsCollection();
  const objectId = asObjectId(id);
  const filter = (objectId ? { _id: objectId } : { slug: id }) as Filter<Product>;
  const update: Record<string, unknown> = {
    $set: { status, updatedAt: new Date(), ...(status === "rejected" ? { rejectionReason: reason?.trim() } : {}) },
    $push: { moderationHistory: { status, reason: reason?.trim(), adminId: admin.id, adminName: admin.name, at: new Date() } },
  };
  if (status !== "rejected") update.$unset = { rejectionReason: "" };
  const result = await products.updateOne(filter, update as any);
  if (result.matchedCount === 0) return null;
  return products.findOne(filter, { projection: PUBLIC_PRODUCT_PROJECTION });
};

export default { getAllProducts, listPublicProducts, listFeatured, listTrending, listRecent, getProductById, getProductBySlug, createProduct, adminUpdateStatus };

