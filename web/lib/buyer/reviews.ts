import "server-only";

import { ObjectId } from "mongodb";

import { getDb } from "@/lib/db/mongodb";

export interface BuyerReviewItem {
  id: string;
  productId: string | null;
  productName: string;
  sellerName: string;
  sellerEmail: string;
  rating: number | null;
  comment: string;
  status: string;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface BuyerReviewsData {
  reviews: BuyerReviewItem[];
  total: number;
  averageRating: number | null;
  error: string | null;
}

function toIso(value: unknown): string | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  }
  if (typeof value === "string" && value.trim()) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }
  return null;
}

function toRating(value: unknown): number | null {
  const rating = typeof value === "number" ? value : typeof value === "string" ? Number(value) : Number.NaN;
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    return null;
  }
  return Math.round(rating);
}

function toIdString(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) {
    return value;
  }
  if (typeof value === "number") {
    return String(value);
  }
  if (value && typeof value === "object") {
    const text = String(value);
    return text && text !== "[object Object]" ? text : null;
  }
  return null;
}

function objectIdCandidates(id: string): unknown[] {
  const candidates: unknown[] = [id];
  if (/^[a-f\d]{24}$/i.test(id)) {
    candidates.push(new ObjectId(id));
  }
  return candidates;
}

/**
 * Reviews written by one buyer, enriched with the seller of each reviewed product.
 */
export async function getBuyerReviews(
  buyerId: string,
  options: { search?: string } = {}
): Promise<BuyerReviewsData> {
  const empty: BuyerReviewsData = { reviews: [], total: 0, averageRating: null, error: null };
  if (!buyerId) {
    return empty;
  }

  try {
    const db = await getDb();

    const filter: Record<string, unknown> = { userId: { $in: objectIdCandidates(buyerId) } };
    const search = options.search?.trim();
    if (search) {
      filter.productName = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    }

    const documents = await db
      .collection("reviews")
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray();

    const productIds = [...new Set(documents.map((document) => toIdString(document.productId)).filter((id): id is string => id !== null))];
    const productObjectIds = productIds.filter((id) => /^[a-f\d]{24}$/i.test(id)).map((id) => new ObjectId(id));

    const products =
      productObjectIds.length > 0
        ? await db
            .collection("products")
            .find({ _id: { $in: productObjectIds } }, { projection: { name: 1, seller: 1 } })
            .toArray()
        : [];
    const productMap = new Map(products.map((product) => [String(product._id), product]));

    const sellerIds = new Set<string>();
    for (const product of products) {
      const seller = product.seller;
      if (typeof seller === "string") {
        sellerIds.add(seller);
      } else if (seller && typeof seller === "object" && "_id" in seller && (seller as { _id?: unknown })._id != null) {
        sellerIds.add(String((seller as { _id: unknown })._id));
      }
    }
    const sellerObjectIds = [...sellerIds].filter((id) => /^[a-f\d]{24}$/i.test(id)).map((id) => new ObjectId(id));
    const sellers =
      sellerObjectIds.length > 0
        ? await db
            .collection("users")
            .find({ _id: { $in: sellerObjectIds } }, { projection: { name: 1, email: 1 } })
            .toArray()
        : [];
    const sellerMap = new Map(sellers.map((seller) => [String(seller._id), seller]));

    const reviews: BuyerReviewItem[] = documents.map((document) => {
      const productId = toIdString(document.productId);
      const product = productId ? productMap.get(productId) : undefined;

      let sellerId: string | null = null;
      let sellerName = "";
      const seller = product?.seller;
      if (typeof seller === "string") {
        sellerId = seller;
      } else if (seller && typeof seller === "object") {
        const record = seller as Record<string, unknown>;
        sellerId = record._id != null ? String(record._id) : null;
        sellerName = typeof record.name === "string" ? record.name : "";
      }
      const sellerUser = sellerId ? sellerMap.get(sellerId) : undefined;
      const userEmail = sellerUser && typeof sellerUser.email === "string" ? sellerUser.email : "";

      const storedName = typeof document.productName === "string" ? document.productName.trim() : "";
      const catalogName = product && typeof product.name === "string" ? product.name : "";

      return {
        id: String(document._id),
        productId,
        productName: storedName || catalogName || "Unknown product",
        sellerName:
          sellerName || (sellerUser && typeof sellerUser.name === "string" ? sellerUser.name : "") || "DoomMart",
        sellerEmail: userEmail,
        rating: toRating(document.rating),
        comment: typeof document.comment === "string" ? document.comment.trim() : "",
        status: typeof document.status === "string" ? document.status : "approved",
        createdAt: toIso(document.createdAt),
        updatedAt: toIso(document.updatedAt),
      };
    });

    const rated = reviews.filter((review): review is BuyerReviewItem & { rating: number } => review.rating !== null);
    const averageRating =
      rated.length > 0
        ? Math.round((rated.reduce((sum, review) => sum + review.rating, 0) / rated.length) * 10) / 10
        : null;

    return { reviews, total: reviews.length, averageRating, error: null };
  } catch {
    return { ...empty, error: "Unable to load your reviews right now. Check the database connection." };
  }
}
