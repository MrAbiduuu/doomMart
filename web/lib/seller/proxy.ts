import { NextResponse } from "next/server";

import { SELLER_API_BASE_URL, getSellerAuthHeaders } from "./api";

export async function proxySellerAction(
  path: string,
  method: "PATCH" | "DELETE",
  body?: FormData
): Promise<NextResponse> {
  const headers = await getSellerAuthHeaders();
  if (!headers) {
    return NextResponse.json({ message: "Seller access is required." }, { status: 401 });
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${SELLER_API_BASE_URL}${path}`, {
      method,
      headers,
      body,
      cache: "no-store",
    });
  } catch {
    return NextResponse.json({ message: "Could not reach the product service." }, { status: 502 });
  }

  const payload = await upstream.json().catch(() => null);
  return NextResponse.json(payload, { status: upstream.status });
}
