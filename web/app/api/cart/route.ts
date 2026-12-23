import { NextResponse } from "next/server";

import { getServerSession } from "@/lib/auth-session";
import { addToCart, clearCart, getCart } from "@/lib/cart";
import { getUserRole } from "@/lib/rbac";

export const runtime = "nodejs";

async function requireBuyer() {
  const session = await getServerSession();
  if (!session?.user) {
    return {
      user: null,
      response: NextResponse.json({ message: "Sign in to use your cart." }, { status: 401 }),
    };
  }
  if (getUserRole(session.user) !== "buyer") {
    return {
      user: null,
      response: NextResponse.json({ message: "Only buyer accounts can use the cart." }, { status: 403 }),
    };
  }
  return { user: session.user, response: null };
}

export async function GET() {
  const session = await getServerSession();
  const cart = await getCart(session?.user.id ?? "");
  return NextResponse.json(cart, { status: cart.error ? 500 : 200 });
}

export async function POST(request: Request) {
  const auth = await requireBuyer();
  if (auth.response) {
    return auth.response;
  }

  const body = (await request.json().catch(() => null)) as { productId?: unknown } | null;
  if (!body || typeof body.productId !== "string" || !body.productId.trim()) {
    return NextResponse.json({ message: "A product is required." }, { status: 400 });
  }

  const result = await addToCart(auth.user.id, body.productId);
  return NextResponse.json({ message: result.message, cart: result.cart }, { status: result.status });
}

export async function DELETE() {
  const auth = await requireBuyer();
  if (auth.response) {
    return auth.response;
  }

  const result = await clearCart(auth.user.id);
  return NextResponse.json({ message: result.message, cart: result.cart }, { status: result.status });
}
