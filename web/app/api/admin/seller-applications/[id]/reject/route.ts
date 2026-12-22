import { NextResponse } from "next/server";

import { proxyAdminAction } from "@/lib/admin/proxy";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const reason = typeof body?.reason === "string" ? body.reason.trim() : "";

  if (!reason) {
    return NextResponse.json({ message: "A rejection reason is required." }, { status: 400 });
  }

  return proxyAdminAction(`/api/v1/admin/seller-applications/${encodeURIComponent(id)}/reject`, "PATCH", {
    reason,
  });
}
