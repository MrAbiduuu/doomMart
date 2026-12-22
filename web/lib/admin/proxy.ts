import { NextResponse } from "next/server";

import { ADMIN_API_BASE_URL, getAdminAuthHeaders } from "./api";

export async function proxyAdminAction(
  path: string,
  method: "PATCH" | "DELETE",
  body?: Record<string, unknown>
): Promise<NextResponse> {
  const headers = await getAdminAuthHeaders();
  if (!headers) {
    return NextResponse.json({ message: "Admin access is required." }, { status: 401 });
  }

  const response = await fetch(`${ADMIN_API_BASE_URL}${path}`, {
    method,
    headers: {
      ...headers,
      ...(body ? { "content-type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  }).catch(() => null);

  if (!response) {
    return NextResponse.json({ message: "Could not reach the admin service." }, { status: 502 });
  }

  const payload = await response.json().catch(() => null);
  return NextResponse.json(
    payload ?? { message: response.ok ? "Done." : "The admin service rejected the action." },
    { status: response.status }
  );
}
