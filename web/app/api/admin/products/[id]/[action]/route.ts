import { NextResponse } from "next/server";

import { ADMIN_API_BASE_URL, getAdminAuthHeaders } from "@/lib/admin/api";

type RouteContext = { params: Promise<{ id: string; action: string }> };

export async function POST(_request: Request, context: RouteContext) {
  const headers = await getAdminAuthHeaders();
  if (!headers) {
    return NextResponse.json({ message: "Admin access is required." }, { status: 401 });
  }

  const { id, action } = await context.params;
  if (!id || !["approve", "dismiss"].includes(action)) {
    return NextResponse.json({ message: "Invalid product action." }, { status: 400 });
  }

  try {
    const upstream = await fetch(
      `${ADMIN_API_BASE_URL}/api/v1/admin/products/${encodeURIComponent(id)}/${action}`,
      { method: "POST", headers, cache: "no-store" }
    );
    const payload = await upstream.json().catch(() => ({}));
    return NextResponse.json(payload, { status: upstream.status });
  } catch {
    return NextResponse.json({ message: "Could not connect to the product service." }, { status: 502 });
  }
}
