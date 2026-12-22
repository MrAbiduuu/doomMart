import { NextResponse } from "next/server";

import { proxyAdminAction } from "@/lib/admin/proxy";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  return proxyAdminAction(`/api/v1/admin/products/${encodeURIComponent(id)}/archive`, "PATCH");
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  return proxyAdminAction(`/api/v1/admin/products/${encodeURIComponent(id)}`, "DELETE");
}
