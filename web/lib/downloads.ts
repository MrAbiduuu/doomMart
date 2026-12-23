import "server-only";

import { ObjectId } from "mongodb";

import { buyerPaymentFilter } from "@/lib/buyer/payment-records";
import { getDb } from "@/lib/db/mongodb";

export interface DownloadTarget {
  fileId: ObjectId;
  fileName: string;
  productName: string;
}

const PAID_STATUS = {
  $or: [
    { status: "paid" },
    { status: "succeeded" },
    { status: "complete" },
    { paymentStatus: "paid" },
  ],
};

/**
 * Returns the private file for a product only when the buyer has a paid
 * payment for it. Ownership is enforced here, never on the client.
 */
export async function getDownloadTarget(
  buyer: { id: string; email: string | null },
  productId: string
): Promise<DownloadTarget | null> {
  if (!buyer.id || !productId.trim()) {
    return null;
  }

  const db = await getDb();
  const productFilter = ObjectId.isValid(productId)
    ? { $or: [{ _id: new ObjectId(productId) }, { slug: productId }] }
    : { slug: productId };

  const product = await db
    .collection("products")
    .findOne(productFilter, { projection: { name: 1, digitalFileId: 1, digitalFileName: 1 } });
  if (!product || product.digitalFileId == null) {
    return null;
  }

  const canonicalId = String(product._id);
  const ownership = await db.collection("payments").findOne(
    {
      $and: [
        buyerPaymentFilter(buyer),
        { $or: [{ productId: canonicalId }, { productIds: canonicalId }] },
        PAID_STATUS,
      ],
    },
    { projection: { _id: 1 } }
  );
  if (!ownership) {
    return null;
  }

  const rawFileId = product.digitalFileId;
  const fileId =
    rawFileId instanceof ObjectId
      ? rawFileId
      : ObjectId.isValid(String(rawFileId))
        ? new ObjectId(String(rawFileId))
        : null;
  if (!fileId) {
    return null;
  }

  const productName = typeof product.name === "string" ? product.name : "DoomMart product";
  return {
    fileId,
    fileName: typeof product.digitalFileName === "string" && product.digitalFileName ? product.digitalFileName : `${productName}.bin`,
    productName,
  };
}
