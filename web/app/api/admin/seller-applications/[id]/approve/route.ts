import { proxyAdminAction } from "@/lib/admin/proxy";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  return proxyAdminAction(`/api/v1/admin/seller-applications/${encodeURIComponent(id)}/approve`, "PATCH");
}
