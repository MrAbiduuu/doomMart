import "server-only";

import { ObjectId } from "mongodb";

import { getDb } from "@/lib/db/mongodb";
import { buyerPaymentFilter } from "@/lib/buyer/payment-records";
import type {
  ProductRatingBucket,
  ProductReviewItem,
  ProductReviewsData,
} from "./reviews-types";

interface ReviewDocument {
  _id?: unknown;
  userId?: unknown;
  userName?: unknown;
  userImage?: unknown;
  rating?: unknown;
  comment?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
}

interface AggregationRow {
  _id: unknown;
  count: number;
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
  const rating =
    typeof value === "number" ? value : typeof value === "string" ? Number(value) : Number.NaN;
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    return null;
  }
  return Math.round(rating);
}

function normalizeReview(value: ReviewDocument): ProductReviewItem | null {
  const id = value._id != null ? String(value._id) : "";
  const rating = toRating(value.rating);
  if (!id || rating === null) {
    return null;
  }
  return {
    id,
    userName:
      typeof value.userName === "string" && value.userName.trim()
        ? value.userName.trim()
        : "DoomMart buyer",
    userImage: typeof value.userImage === "string" && value.userImage ? value.userImage : null,
    rating,
    comment: typeof value.comment === "string" ? value.comment.trim() : "",
    createdAt: toIso(value.createdAt),
    updatedAt: toIso(value.updatedAt),
  };
}

function summarize(rows: AggregationRow[]): {
  count: number;
  average: number | null;
  distribution: ProductRatingBucket[];
} {
  const byRating = new Map<number, number>();
  let count = 0;
  let sum = 0;

  for (const row of rows) {
    const rating = toRating(row._id);
    if (rating === null) {
      continue;
    }
    const amount = Number(row.count) || 0;
    byRating.set(rating, amount);
    count += amount;
    sum += rating * amount;
  }

  const distribution: ProductRatingBucket[] = [];
  for (let rating = 5; rating >= 1; rating -= 1) {
    distribution.push({ rating, count: byRating.get(rating) ?? 0 });
  }

  return { count, average: count > 0 ? sum / count : null, distribution };
}

const EMPTY_DISTRIBUTION: ProductRatingBucket[] = [5, 4, 3, 2, 1].map((rating) => ({
  rating,
  count: 0,
}));

const SUMMARY_PIPELINE = [
  { $group: { _id: "$rating", count: { $sum: 1 } } },
];

/**
 * Public rating data for one product. `viewerId` is optional and only used to
 * pre-fill the signed-in user's own rating.
 */
export async function getProductReviews(
  productId: string,
  viewerId?: string | null
): Promise<ProductReviewsData> {
  const empty: ProductReviewsData = {
    reviews: [],
    average: null,
    count: 0,
    distribution: EMPTY_DISTRIBUTION,
    viewerRating: null,
    error: null,
  };

  if (!productId.trim()) {
    return empty;
  }

  try {
    const db = await getDb();
    const reviews = db.collection("reviews");

    const [rows, documents, viewer] = await Promise.all([
      reviews
        .aggregate([{ $match: { productId } }, ...SUMMARY_PIPELINE])
        .toArray() as Promise<AggregationRow[]>,
      reviews.find({ productId }).sort({ createdAt: -1 }).limit(50).toArray(),
      viewerId
        ? reviews.findOne({ productId, userId: viewerId }, { projection: { rating: 1 } })
        : Promise.resolve(null),
    ]);

    const summary = summarize(rows);

    return {
      reviews: documents
        .map((document) => normalizeReview(document as ReviewDocument))
        .filter((review): review is ProductReviewItem => review !== null),
      ...summary,
      viewerRating: viewer ? toRating(viewer.rating) : null,
      error: null,
    };
  } catch {
    return { ...empty, error: "Reviews couldn't be loaded right now." };
  }
}

export interface SubmitReviewInput {
  productId: string;
  userId: string;
  userName: string;
  userEmail: string;
  userImage?: string | null;
  rating: number;
  comment?: string;
}

export interface SubmitReviewResult {
  ok: boolean;
  status: number;
  message: string;
  average?: number | null;
  count?: number;
  distribution?: ProductRatingBucket[];
}

export async function submitProductReview(input: SubmitReviewInput): Promise<SubmitReviewResult> {
  const rating = toRating(input.rating);
  if (rating === null) {
    return { ok: false, status: 400, message: "Choose a rating from 1 to 5 stars." };
  }
  if (!input.userId) {
    return { ok: false, status: 401, message: "Sign in to rate this product." };
  }

  const comment = (input.comment ?? "").trim().slice(0, 2000);

  try {
    const db = await getDb();
    const products = db.collection("products");
    const objectId = /^[a-f\d]{24}$/i.test(input.productId)
      ? new ObjectId(input.productId)
      : null;

    const product = await products.findOne(
      objectId ? { $or: [{ _id: objectId }, { slug: input.productId }] } : { slug: input.productId },
      { projection: { name: 1, seller: 1 } }
    );
    if (!product) {
      return { ok: false, status: 404, message: "Product not found." };
    }

    const productKey = String(product._id);
    const productName = typeof product.name === "string" ? product.name : "DoomMart product";

    // Sellers can't review their own products.
    const seller = product.seller;
    const sellerId =
      typeof seller === "string"
        ? seller
        : seller && typeof seller === "object" && "_id" in seller
          ? String((seller as { _id: unknown })._id)
          : "";
    if (sellerId && sellerId === input.userId) {
      return { ok: false, status: 403, message: "You can't review your own product." };
    }

    // Only verified buyers of this product can review it.
    const purchased = await db.collection("payments").findOne(
      {
        $and: [
          buyerPaymentFilter({ id: input.userId, email: input.userEmail || null }),
          { $or: [{ productId: productKey }, { productIds: productKey }] },
          { $or: [{ status: "paid" }, { status: "succeeded" }, { status: "complete" }, { paymentStatus: "paid" }] },
        ],
      },
      { projection: { _id: 1 } }
    );
    if (!purchased) {
      return { ok: false, status: 403, message: "Buy this product before reviewing it." };
    }

    const reviews = db.collection("reviews");
    const now = new Date();

    // One review per account per product; unique index is best-effort.
    await reviews
      .createIndex({ productId: 1, userId: 1 }, { unique: true })
      .catch(() => undefined);

    await reviews.updateOne(
      { productId: productKey, userId: input.userId },
      {
        $set: {
          productId: productKey,
          productName,
          userId: input.userId,
          userName: input.userName,
          userEmail: input.userEmail,
          userImage: input.userImage ?? null,
          rating,
          comment,
          status: "approved",
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true }
    );

    const rows = (await reviews
      .aggregate([{ $match: { productId: productKey } }, ...SUMMARY_PIPELINE])
      .toArray()) as AggregationRow[];
    const summary = summarize(rows);

    if (summary.count > 0 && summary.average !== null) {
      await products.updateOne(
        { _id: product._id },
        {
          $set: {
            rating: Math.round(summary.average * 100) / 100,
            reviewCount: summary.count,
            updatedAt: now,
          },
        }
      );
    }

    return {
      ok: true,
      status: 200,
      message: "Thanks! Your rating has been saved.",
      average: summary.average,
      count: summary.count,
      distribution: summary.distribution,
    };
  } catch {
    return {
      ok: false,
      status: 500,
      message: "Couldn't save your rating right now. Please try again.",
    };
  }
}

/** Removes the signed-in buyer's own review and refreshes the product rating. */
export async function deleteProductReview(input: {
  productId: string;
  userId: string;
}): Promise<{ ok: boolean; status: number; message: string }> {
  if (!input.userId) {
    return { ok: false, status: 401, message: "Sign in to manage your review." };
  }

  try {
    const db = await getDb();
    const products = db.collection("products");
    const objectId = /^[a-f\d]{24}$/i.test(input.productId) ? new ObjectId(input.productId) : null;
    const product = await products.findOne(
      objectId ? { $or: [{ _id: objectId }, { slug: input.productId }] } : { slug: input.productId },
      { projection: { _id: 1 } }
    );
    if (!product) {
      return { ok: false, status: 404, message: "Product not found." };
    }

    const productKey = String(product._id);
    const reviews = db.collection("reviews");
    const result = await reviews.deleteOne({ productId: productKey, userId: input.userId });
    if (result.deletedCount === 0) {
      return { ok: false, status: 404, message: "You haven't reviewed this product." };
    }

    const rows = (await reviews.aggregate([{ $match: { productId: productKey } }, ...SUMMARY_PIPELINE]).toArray()) as AggregationRow[];
    const summary = summarize(rows);
    await products.updateOne(
      { _id: product._id },
      {
        $set: {
          rating: summary.average !== null ? Math.round(summary.average * 100) / 100 : 0,
          reviewCount: summary.count,
          updatedAt: new Date(),
        },
      }
    );

    return { ok: true, status: 200, message: "Your review was removed." };
  } catch {
    return { ok: false, status: 500, message: "Couldn't remove your review right now. Please try again." };
  }
}
