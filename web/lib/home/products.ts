import "server-only";

import type { Product, ProductsResult } from "./types";

const API_BASE_URL = (
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000"
).replace(/\/$/, "");

function normalizeProducts(payload: unknown): Product[] {
  if (Array.isArray(payload)) {
    return payload as Product[];
  }

  if (
    payload &&
    typeof payload === "object" &&
    "data" in payload &&
    Array.isArray((payload as { data?: unknown }).data)
  ) {
    return (payload as { data: Product[] }).data;
  }

  if (
    payload &&
    typeof payload === "object" &&
    "products" in payload &&
    Array.isArray((payload as { products?: unknown }).products)
  ) {
    return (payload as { products: Product[] }).products;
  }

  return [];
}

function normalizeProduct(payload: unknown): Product | null {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return null;
  }

  const record = payload as Record<string, unknown>;
  if ("product" in record && record.product && typeof record.product === "object") {
    return record.product as Product;
  }
  if ("data" in record && record.data && typeof record.data === "object" && !Array.isArray(record.data)) {
    return record.data as Product;
  }
  if (typeof record.name === "string") {
    return payload as Product;
  }
  return null;
}

export async function getHomeProducts(): Promise<ProductsResult> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/products`, {
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      return {
        products: [],
        error: `Unable to load products right now (status ${response.status}).`,
      };
    }

    const payload = (await response.json()) as unknown;
    return { products: normalizeProducts(payload), error: null };
  } catch {
    return {
      products: [],
      error:
        "We couldn't connect to the product service. Make sure the API is running and try again.",
    };
  }
}

export async function getProductById(id: string): Promise<{ product: Product | null; error: string | null }> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/products/${encodeURIComponent(id)}`, {
      next: { revalidate: 60 },
    });

    if (response.status === 404) {
      return { product: null, error: null };
    }

    if (!response.ok) {
      return {
        product: null,
        error: `Unable to load this product right now (status ${response.status}).`,
      };
    }

    const payload = (await response.json()) as unknown;
    const product = normalizeProduct(payload);
    if (!product) {
      return { product: null, error: "The product data was not in the expected format." };
    }

    return { product, error: null };
  } catch {
    return {
      product: null,
      error:
        "We couldn't connect to the product service. Make sure the API is running and try again.",
    };
  }
}

export function formatPrice(price: number | null | undefined): string | null {
  if (typeof price !== "number" || Number.isNaN(price) || price < 0) {
    return null;
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: price % 1 === 0 ? 0 : 2,
  }).format(price);
}

export function getDiscountPercent(
  price: number | null | undefined,
  originalPrice: number | null | undefined
): number | null {
  if (
    typeof price !== "number" ||
    typeof originalPrice !== "number" ||
    originalPrice <= 0 ||
    price >= originalPrice
  ) {
    return null;
  }

  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function getProductHref(product: Product): string {
  const id = product._id || product.slug;
  return id ? `/products/${id}` : "/explore";
}
