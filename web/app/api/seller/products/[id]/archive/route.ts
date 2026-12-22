import { proxySellerAction } from "@/lib/seller/proxy";

type ArchiveRouteContext = { params: Promise<{ id: string }> };

export async function PATCH(_request: Request, context: ArchiveRouteContext) {
  const { id } = await context.params;
  return proxySellerAction(`/api/v1/seller/products/${encodeURIComponent(id)}/archive`, "PATCH");
}
