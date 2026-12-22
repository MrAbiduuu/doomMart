import { NextResponse } from "next/server";

import { proxySellerAction } from "@/lib/seller/proxy";

type ProductRouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: ProductRouteContext) {
  const { id } = await context.params;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ message: "The product form data could not be read." }, { status: 400 });
  }

  return proxySellerAction(`/api/v1/seller/products/${encodeURIComponent(id)}`, "PATCH", formData);
}

export async function DELETE(_request: Request, context: ProductRouteContext) {
  const { id } = await context.params;
  return proxySellerAction(`/api/v1/seller/products/${encodeURIComponent(id)}`, "DELETE");
}
