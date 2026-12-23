import { NextResponse } from "next/server";

import { getServerSession } from "@/lib/auth-session";
import { removeFromCart } from "@/lib/cart";
import { getUserRole } from "@/lib/rbac";

export const runtime = "nodejs";

export async function DELETE(_request: Request, { params }: { params: Promise<{ productId: string }> }) {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ message: "Sign in to use your cart." }, { status: 401 });
  }
  if (getUserRole(session.user) !== "buyer") {
    return NextResponse.json({ message: "Only buyer accounts can use the cart." }, { status: 403 });
  }

  const { productId } = await params;
  const result = await removeFromCart(session.user.id, decodeURIComponent(productId));
  return NextResponse.json({ message: result.message, cart: result.cart }, { status: result.status });
}
