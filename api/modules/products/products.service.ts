import { GridFSBucket, ObjectId } from "mongodb";
import { collection } from "../../src/config/database/db.ts";
import type { Product } from "./products.model.ts";

const productsCollection = collection.collection<Product>("products");
const privateFiles = new GridFSBucket(collection, { bucketName: "privateProductFiles" });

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

const getAllProducts = async (): Promise<Product[]> => productsCollection.find({ $or: [{ status: "approved" }, { status: { $exists: false } }] }, { projection: { digitalFileId: 0, digitalFileName: 0 } }).toArray();

const getProductById = async (id: string): Promise<Product | null> => {
  if (ObjectId.isValid(id)) {
    const product = await productsCollection.findOne({ _id: new ObjectId(id), $or: [{ status: "approved" }, { status: { $exists: false } }] }, { projection: { digitalFileId: 0, digitalFileName: 0 } });
    if (product) return product;
  }
  return productsCollection.findOne({ slug: id, $or: [{ status: "approved" }, { status: { $exists: false } }] }, { projection: { digitalFileId: 0, digitalFileName: 0 } });
};

const createProduct = async (input: NewProduct): Promise<Product> => {
  const fileId = new ObjectId();
  const stream = privateFiles.openUploadStream(input.fileName, {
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
  };

  try {
    await productsCollection.insertOne(product);
  } catch (error) {
    await privateFiles.delete(fileId).catch(() => undefined);
    throw error;
  }
  return product;
};

export default { getAllProducts, getProductById, createProduct };
