import "server-only";

import { getServerSession } from "@/lib/auth-session";
import { getUserRole } from "@/lib/rbac";

export const SELLER_API_BASE_URL = (
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000"
).replace(/\/$/, "");

/**
 * Derives the seller identity from the verified web session.
 * The API expects the seller API key plus the seller id/name headers
 * (same convention as the product submission proxy).
 */
export async function getSellerAuthHeaders(): Promise<Record<string, string> | null> {
  const session = await getServerSession();
  const user = session?.user;
  if (!user || getUserRole(user) !== "seller") {
    return null;
  }

  return {
    "x-doommart-seller-key": process.env.SELLER_API_KEY || "",
    "x-seller-id": user.id,
    "x-seller-name": user.name || user.email || "DoomMart Seller",
  };
}

/**
 * Calls a seller-scoped endpoint on the Express API using the
 * session-derived seller identity. Throws when the caller is not
 * an authenticated seller.
 */
export async function fetchSellerApi(path: string, query?: Record<string, string>): Promise<Response> {
  const headers = await getSellerAuthHeaders();
  if (!headers) {
    throw new Error("Seller sign-in is required.");
  }

  const url = new URL(`${SELLER_API_BASE_URL}${path}`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value) {
        url.searchParams.set(key, value);
      }
    }
  }

  return fetch(url, {
    headers,
    cache: "no-store",
  });
}
