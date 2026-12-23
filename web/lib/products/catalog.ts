import "server-only";

import { getDb } from "@/lib/db/mongodb";
import type { Product } from "@/lib/home/types";

export interface CatalogQuery {
  q?: string;
  category?: string;
  fileType?: string;
  min?: number | null;
  max?: number | null;
  rating?: number | null;
  sort?: string;
  page?: number;
  limit?: number;
}

export interface CatalogResult {
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
  limit: number;
  categories: string[];
  fileTypes: string[];
  error: string | null;
}

/** Whitelisted sorts - never pass user input to Mongo's sort. */
const SORTS: Record<string, Record<string, 1 | -1>> = {
  recent: { createdAt: -1, _id: -1 },
  "price-asc": { price: 1, _id: 1 },
  "price-desc": { price: -1, _id: -1 },
  rating: { rating: -1, _id: 1 },
};

const APPROVED = { $or: [{ status: "approved" }, { status: { $exists: false } }, { status: null }] };

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function stringList(values: unknown[]): string[] {
  return [...new Set(values.filter((value): value is string => typeof value === "string" && Boolean(value.trim())))].sort(
    (a, b) => a.localeCompare(b)
  );
}

/** Server-side marketplace search, filtering, sorting, and pagination. */
export async function getCatalog(query: CatalogQuery = {}): Promise<CatalogResult> {
  const limit = Math.min(Math.max(query.limit ?? 12, 1), 48);
  const page = Math.max(query.page ?? 1, 1);
  const empty: CatalogResult = {
    products: [],
    total: 0,
    page,
    totalPages: 1,
    limit,
    categories: [],
    fileTypes: [],
    error: null,
  };

  try {
    const db = await getDb();
    const products = db.collection("products");

    const clauses: Record<string, unknown>[] = [APPROVED];
    if (query.q?.trim()) {
      const regex = { $regex: escapeRegex(query.q.trim()), $options: "i" };
      clauses.push({
        $or: [{ name: regex }, { description: regex }, { category: regex }, { fileType: regex }, { tags: regex }],
      });
    }
    if (query.category?.trim()) {
      clauses.push({ category: query.category.trim() });
    }
    if (query.fileType?.trim()) {
      clauses.push({ fileType: query.fileType.trim() });
    }
    if (query.min !== null && query.min !== undefined) {
      clauses.push({ price: { $gte: query.min } });
    }
    if (query.max !== null && query.max !== undefined) {
      clauses.push({ price: { $lte: query.max } });
    }
    if (query.rating !== null && query.rating !== undefined) {
      clauses.push({ rating: { $gte: query.rating } });
    }

    const filter = { $and: clauses };
    const sort = SORTS[query.sort ?? "recent"] ?? SORTS.recent;

    const [documents, total, categories, fileTypes] = await Promise.all([
      products
        .find(filter)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .toArray(),
      products.countDocuments(filter),
      products.distinct("category", APPROVED),
      products.distinct("fileType", APPROVED),
    ]);

    return {
      products: documents.map((document) => ({ ...document, _id: String(document._id) }) as unknown as Product),
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      limit,
      categories: stringList(categories),
      fileTypes: stringList(fileTypes),
      error: null,
    };
  } catch {
    return { ...empty, error: "We couldn't load products right now. Check that MongoDB is reachable and try again." };
  }
}
