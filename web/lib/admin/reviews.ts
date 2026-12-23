import "server-only";

import { fetchAdminApi } from "./api";
import { getAdminDb, isRecord, sanitizeRecord, toIsoDate, toNumberValue, toStringValue } from "./mongo";

export interface AdminReview {
  id: string;
  reviewerName: string;
  productName: string;
  rating: number | null;
  comment: string;
  status: string;
  createdAt: string | null;
}

export interface AdminReviewsResult {
  reviews: AdminReview[];
  total: number;
  error: string | null;
}

export interface AdminReviewsQuery {
  product?: string;
  rating?: string;
  status?: string;
  page?: number;
  limit?: number;
}

function pickString(source: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const value = toStringValue(source[key]);
    if (value) {
      return value;
    }
  }
  return "";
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

function normalizeReview(value: unknown): AdminReview | null {
  if (!isRecord(value)) {
    return null;
  }
  const id = toIdString(value._id) ?? toIdString(value.id);
  if (!id) {
    return null;
  }

  const nestedUser = isRecord(value.user) ? value.user : isRecord(value.buyer) ? value.buyer : null;
  const nestedProduct = isRecord(value.product) ? value.product : null;
  const combined = nestedUser ? { ...nestedUser, ...value, user: nestedUser } : value;

  return {
    id,
    reviewerName:
      pickString(combined, ["reviewerName", "userName", "name", "buyerName", "displayName"]) || "Anonymous buyer",
    productName:
      pickString(combined, ["productName", "productTitle"]) ||
      (nestedProduct ? pickString(nestedProduct, ["name", "title"]) : "") ||
      "Unknown product",
    rating: toNumberValue(combined.rating),
    comment: pickString(combined, ["comment", "review", "text", "message", "content"]),
    status: pickString(combined, ["status", "moderationStatus"]) || "approved",
    createdAt: toIsoDate(value.createdAt ?? value.reviewedAt ?? value.updatedAt),
  };
}

async function getReviewsFromDatabase(query: AdminReviewsQuery): Promise<AdminReviewsResult> {
  const db = await getAdminDb();
  if (!db) {
    return { reviews: [], total: 0, error: "Unable to load reviews right now." };
  }

  const reviews = db.collection("reviews");
  const clauses: Record<string, unknown>[] = [];
  if (query.status) {
    clauses.push({ status: query.status });
  }
  if (query.rating) {
    const rating = Number(query.rating);
    if (Number.isFinite(rating)) {
      clauses.push({ rating });
    }
  }
  if (query.product) {
    clauses.push({ productId: query.product });
  }
  const filter = clauses.length > 0 ? { $and: clauses } : {};
  const page = query.page && query.page > 0 ? query.page : 1;
  const limit = query.limit && query.limit > 0 ? query.limit : 10;

  try {
    const [documents, total] = await Promise.all([
      reviews.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
      reviews.countDocuments(filter),
    ]);
    return {
      reviews: documents
        .map((document) => normalizeReview(sanitizeRecord(document as Record<string, unknown>)))
        .filter((review): review is AdminReview => review !== null),
      total,
      error: null,
    };
  } catch {
    return { reviews: [], total: 0, error: "Unable to load reviews right now." };
  }
}

export async function getAdminReviews(query: AdminReviewsQuery = {}): Promise<AdminReviewsResult> {
  const params: Record<string, string> = {};
  if (query.product?.trim()) {
    params.productId = query.product.trim();
  }
  if (query.rating?.trim()) {
    params.rating = query.rating.trim();
  }
  if (query.status?.trim()) {
    params.status = query.status.trim();
  }
  if (query.page && query.page > 0) {
    params.page = String(query.page);
  }
  if (query.limit && query.limit > 0) {
    params.limit = String(query.limit);
  }

  try {
    const response = await fetchAdminApi("/api/v1/admin/reviews", params);
    if (response.ok) {
      const payload: unknown = await response.json();
      const list = Array.isArray(payload)
        ? payload
        : isRecord(payload)
          ? Array.isArray(payload.reviews)
            ? payload.reviews
            : Array.isArray(payload.data)
              ? payload.data
              : Array.isArray(payload.items)
                ? payload.items
                : []
          : [];
      const reviews = list.map(normalizeReview).filter((review): review is AdminReview => review !== null);
      return {
        reviews,
        total: isRecord(payload) && typeof payload.total === "number" ? payload.total : reviews.length,
        error: null,
      };
    }
  } catch {
    // Admin reviews endpoint unavailable: fall back to a direct read-only query.
  }

  return getReviewsFromDatabase(query);
}
