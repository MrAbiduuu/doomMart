import { NextResponse } from "next/server";

import { proxyAdminAction } from "@/lib/admin/proxy";

type RouteContext = { params: Promise<{ id: string }> };

const ALLOWED_STATUSES = ["approved", "rejected", "pending"] as const;

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const status = typeof body?.status === "string" ? body.status : "";
  const reason = typeof body?.reason === "string" ? body.reason.trim() : "";

  if (!(ALLOWED_STATUSES as readonly string[]).includes(status)) {
    return NextResponse.json({ message: "A valid product status is required." }, { status: 400 });
  }
  if (status === "rejected" && !reason) {
    return NextResponse.json({ message: "A rejection reason is required." }, { status: 400 });
  }

  return proxyAdminAction(`/api/v1/admin/products/${encodeURIComponent(id)}/status`, "PATCH", {
    status,
    ...(reason ? { reason } : {}),
  });
}
