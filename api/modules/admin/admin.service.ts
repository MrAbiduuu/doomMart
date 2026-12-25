import { GridFSBucket, ObjectId, type Filter, type UpdateFilter } from "mongodb";
import { collection } from "../../src/config/database/db.ts";
import type { Product } from "../products/products.model.ts";
import type { AdminIdentity, AdminProductStatus } from "./admin.model.ts";

const productsCollection = () => collection.collection<Product>("products");
const privateFiles = () => new GridFSBucket(collection.db(), { bucketName: "privateProductFiles" });

const publicProjection = { digitalFileId: 0, digitalFileName: 0 } as const;

function productFilter(id: string): Filter<Product> {
  return ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { slug: id };
}

function moderationEntry(status: string, reason: string | undefined, admin: AdminIdentity) {
  return {
    status,
    ...(reason ? { reason } : {}),
    adminId: admin.id,
    adminName: admin.name,
    at: new Date(),
  };
}

const updateProductStatus = async (
  id: string,
  status: AdminProductStatus,
  reason: string | undefined,
  admin: AdminIdentity
): Promise<Product | null> => {
  const filter = productFilter(id);
  const update: UpdateFilter<Product> = {
    $set: {
      status,
      updatedAt: new Date(),
      ...(status === "rejected" ? { rejectionReason: reason } : {}),
    },
    $push: { moderationHistory: moderationEntry(status, reason, admin) as any },
  };
  if (status !== "rejected") {
    update.$unset = { rejectionReason: "" };
  }

  const result = await productsCollection().updateOne(filter, update as any);
  if (result.matchedCount === 0) {
    return null;
  }
  return productsCollection().findOne(filter, { projection: publicProjection });
};

const archiveProduct = async (id: string, admin: AdminIdentity): Promise<Product | null> => {
  const filter = productFilter(id);
  const result = await productsCollection().updateOne(filter, {
    $set: { status: "archived", updatedAt: new Date() },
    $push: { moderationHistory: moderationEntry("archived", undefined, admin) as any },
  } as any);
  if (result.matchedCount === 0) {
    return null;
  }
  return productsCollection().findOne(filter, { projection: publicProjection });
};

const deleteProduct = async (id: string): Promise<Product | null> => {
  const product = await productsCollection().findOne(productFilter(id));
  if (!product) {
    return null;
  }

  const fileId = product.digitalFileId;
  if (fileId) {
    const objectId = typeof fileId === "string" ? (ObjectId.isValid(fileId) ? new ObjectId(fileId) : null) : fileId;
    if (objectId) {
      await privateFiles().delete(objectId).catch(() => undefined);
    }
  }

  await productsCollection().deleteOne({ _id: product._id });
  return product;
};

export default { updateProductStatus, archiveProduct, deleteProduct };
