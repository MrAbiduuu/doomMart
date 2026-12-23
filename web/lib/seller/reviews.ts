import "server-only";

import { ObjectId } from "mongodb";

import { getDb } from "@/lib/db/mongodb";

export interface SellerReviewItem {
  id: string;
  productId: string | null;
  productName: string;
  buyerName: string;
  buyerEmail: string;
  rating: number | null;
  comment: string;
  status: string;
  createdAt: string | null;
}

export interface SellerReviewsData {
  reviews: SellerReviewItem[];
  total: number;
  averageRating: number | null;
  productOptions: Array<{ id: string; name: string }>;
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

/** Read-only reviews on a seller's own products. */
export async function getSellerReviews(
  sellerId: string,
  options: { product?: string; rating?: number | null } = {}
): Promise<SellerReviewsData> {
  const empty: SellerReviewsData = {
    reviews: [],
    total: 0,
    averageRating: null,
    productOptions: [],
    error: null,
  };
  if (!sellerId) {
    return empty;
  }

  try {
    const db = await getDb();
    const sellerClauses: Record<string, unknown>[] = [{ seller: sellerId }];
    if (ObjectId.isValid(sellerId)) {
      sellerClauses.push({ "seller._id": new ObjectId(sellerId) }, { "seller._id": sellerId });
    }

    const productDocuments = await db
      .collection("products")
      .find({ $or: sellerClauses }, { projection: { name: 1 } })
      .toArray();
    const productOptions = productDocuments.map((product) => ({
      id: String(product._id),
      name: typeof product.name === "string" ? product.name : "Product",
    }));
    const productIds = productOptions.map((product) => product.id);
    if (productIds.length === 0) {
      return empty;
    }

    const filter: Record<string, unknown> = { productId: { $in: productIds } };
    if (options.product && productIds.includes(options.product)) {
      filter.productId = options.product;
    }
    if (options.rating && options.rating >= 1 && options.rating <= 5) {
      filter.rating = options.rating;
    }

    const documents = await db
      .collection("reviews")
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray();

    const reviews: SellerReviewItem[] = documents.map((document) => ({
      id: String(document._id),
      productId: document.productId != null ? String(document.productId) : null,
      productName: typeof document.productName === "string" ? document.productName : "Product",
      buyerName: typeof document.userName === "string" ? document.userName : "DoomMart buyer",
      buyerEmail: typeof document.userEmail === "string" ? document.userEmail : "",
      rating: typeof document.rating === "number" ? document.rating : null,
      comment: typeof document.comment === "string" ? document.comment : "",
      status: typeof document.status === "string" ? document.status : "approved",
      createdAt: toIso(document.createdAt),
    }));

    const rated = reviews.filter((review): review is SellerReviewItem & { rating: number } => review.rating !== null);
    const averageRating =
      rated.length > 0
        ? Math.round((rated.reduce((sum, review) => sum + review.rating, 0) / rated.length) * 10) / 10
        : null;

    return { reviews, total: reviews.length, averageRating, productOptions, error: null };
  } catch {
    return { ...empty, error: "Unable to load reviews right now. Check the database connection." };
  }
}
