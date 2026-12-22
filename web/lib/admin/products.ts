import "server-only";

import { fetchAdminApi } from "./api";
import { ADMIN_API_BASE_URL } from "./api";
import { escapeRegex, getAdminDb, isRecord, sanitizeRecord, toIsoDate, toNumberValue, toStringValue } from "./mongo";

export interface AdminProduct {
  id: string;
  name: string;
  sellerName: string;
  category: string;
  price: number | null;
  status: string;
  createdAt: string | null;
  rejectionReason: string | null;
}

export interface AdminProductCounts {
  total: number;
  approved: number;
  pending: number;
  rejected: number;
}

export interface AdminProductsResult {
  products: AdminProduct[];
  total: number;
  counts: AdminProductCounts | null;
  error: string | null;
}

export interface AdminProductsQuery {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
}

function sellerName(seller: unknown): string {
  if (typeof seller === "string") {
    return seller;
  }
  if (isRecord(seller)) {
    return toStringValue(seller.name);
  }
  return "";
}

function normalizeProduct(value: unknown): AdminProduct | null {
  if (!isRecord(value)) {
    return null;
  }
  const id =
    typeof value._id === "string" ? value._id : typeof value.id === "string" ? value.id : null;
  const name = toStringValue(value.name);
  if (!id || !name) {
    return null;
  }
  return {
    id,
    name,
    sellerName: sellerName(value.seller) || toStringValue(value.sellerName),
    category: toStringValue(value.category),
    price: toNumberValue(value.price),
    status: toStringValue(value.status) || "approved",
    createdAt: toIsoDate(value.createdAt),
    rejectionReason: toStringValue(value.rejectionReason) || null,
  };
}

async function getProductsFromDatabase(options: AdminProductsQuery): Promise<AdminProductsResult> {
  const db = await getAdminDb();
  if (!db) {
    return { products: [], total: 0, counts: null, error: "Unable to load products right now." };
  }

  const products = db.collection("products");
  const searchFilter = options.search
    ? {
        $or: [
          { name: { $regex: escapeRegex(options.search), $options: "i" } },
          { "seller.name": { $regex: escapeRegex(options.search), $options: "i" } },
          { category: { $regex: escapeRegex(options.search), $options: "i" } },
        ],
      }
    : null;
  const statusFilter = options.status ? { status: options.status } : null;
  const clauses = [searchFilter, statusFilter].filter((clause): clause is NonNullable<typeof clause> => clause !== null);
  const filter = clauses.length > 0 ? { $and: clauses } : {};

  const page = options.page && options.page > 0 ? options.page : 1;
  const limit = options.limit && options.limit > 0 ? options.limit : 10;

  try {
    const [documents, total, totalAll, approved, pending, rejected] = await Promise.all([
      products
        .find(filter, {
          projection: {
            name: 1,
            category: 1,
            price: 1,
            status: 1,
            seller: 1,
            createdAt: 1,
            rejectionReason: 1,
          },
        })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .toArray(),
      products.countDocuments(filter),
      products.countDocuments({}),
      products.countDocuments({ status: "approved" }),
      products.countDocuments({ status: "pending" }),
      products.countDocuments({ status: "rejected" }),
    ]);

    const normalized = documents
      .map((document) => normalizeProduct(sanitizeRecord(document as Record<string, unknown>)))
      .filter((product): product is AdminProduct => product !== null);

    return {
      products: normalized,
      total,
      counts: { total: totalAll, approved, pending, rejected },
      error: null,
    };
  } catch {
    return { products: [], total: 0, counts: null, error: "Unable to load products right now." };
  }
}

export async function getAdminProducts(options: AdminProductsQuery = {}): Promise<AdminProductsResult> {
  const query: Record<string, string> = {};
  if (options.search?.trim()) {
    query.q = options.search.trim();
  }
  if (options.status?.trim()) {
    query.status = options.status.trim();
  }
  if (options.page && options.page > 0) {
    query.page = String(options.page);
  }
  if (options.limit && options.limit > 0) {
    query.limit = String(options.limit);
  }

  try {
    const response = await fetchAdminApi("/api/v1/admin/products", query);
    if (response.ok) {
      const payload: unknown = await response.json();
      const list = Array.isArray(payload)
        ? payload
        : isRecord(payload)
          ? (Array.isArray(payload.products) ? payload.products : Array.isArray(payload.data) ? payload.data : Array.isArray(payload.items) ? payload.items : [])
          : [];
      const normalized = list.map(normalizeProduct).filter((product): product is AdminProduct => product !== null);
      const container = isRecord(payload) ? payload : null;
      return {
        products: normalized,
        total: container && typeof container.total === "number" ? container.total : normalized.length,
        counts: null,
        error: null,
      };
    }
  } catch {
    // Admin products endpoint unavailable: fall back to a direct read-only query.
  }

  // Older API deployments expose only the public catalog endpoint. It still lets
  // the admin page show live approved listings while the DB fallback is attempted.
  try {
    const response = await fetch(`${ADMIN_API_BASE_URL}/api/v1/products`, { cache: "no-store" });
    if (response.ok) {
      const payload: unknown = await response.json();
      const list = Array.isArray(payload)
        ? payload
        : isRecord(payload)
          ? (Array.isArray(payload.products) ? payload.products : Array.isArray(payload.data) ? payload.data : [])
          : [];
      const normalized = list.map(normalizeProduct).filter((product): product is AdminProduct => product !== null);
      const filtered = options.search?.trim()
        ? normalized.filter((product) => `${product.name} ${product.sellerName} ${product.category}`.toLowerCase().includes(options.search!.trim().toLowerCase()))
        : normalized;
      const page = options.page && options.page > 0 ? options.page : 1;
      const limit = options.limit && options.limit > 0 ? options.limit : 10;
      return {
        products: filtered.slice((page - 1) * limit, page * limit),
        total: filtered.length,
        counts: null,
        error: null,
      };
    }
  } catch {
    // Keep trying the database source below.
  }

  return getProductsFromDatabase(options);
}
