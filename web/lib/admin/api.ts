import "server-only";

import { getServerSession } from "@/lib/auth-session";
import { getUserRole } from "@/lib/rbac";
import { signServiceToken } from "@/lib/service-auth";

export const ADMIN_API_BASE_URL = (
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000"
).replace(/\/$/, "");

/**
 * Builds Authorization for the Express admin API from the verified web session.
 * The API verifies the JWT and derives identity/role from it (no trusted ID headers).
 */
export async function getAdminAuthHeaders(): Promise<Record<string, string> | null> {
  const session = await getServerSession();
  const user = session?.user;
  if (!user || getUserRole(user) !== "admin") {
    return null;
  }

  const token = signServiceToken({
    id: user.id,
    name: user.name ?? null,
    email: user.email ?? null,
    role: "admin",
  });

  return { Authorization: `Bearer ${token}` };
}

export async function fetchAdminApi(path: string, query?: Record<string, string>): Promise<Response> {
  const headers = await getAdminAuthHeaders();
  if (!headers) {
    throw new Error("Admin access is required.");
  }

  const url = new URL(`${ADMIN_API_BASE_URL}${path}`);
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
