import { NextResponse } from "next/server";

import { getServerSession } from "@/lib/auth-session";
import { getUserRole } from "@/lib/rbac";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session?.user || getUserRole(session.user) !== "buyer") {
    return NextResponse.json({ message: "Buyer sign-in is required." }, { status: 401 });
  }

  const body = await request.json().catch(() => null) as { productId?: unknown } | null;
  if (!body || typeof body.productId !== "string" || !body.productId.trim()) {
    return NextResponse.json({ message: "A product is required for checkout." }, { status: 400 });
  }

  const apiUrl = (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");
  const checkoutKey = process.env.CHECKOUT_API_KEY;
  if (!checkoutKey) {
    return NextResponse.json({ message: "Secure checkout is not configured yet." }, { status: 503 });
  }

  const upstream = await fetch(`${apiUrl}/api/v1/checkout/sessions`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-doommart-checkout-key": checkoutKey,
      "x-buyer-id": session.user.id,
      "x-buyer-email": session.user.email || "",
    },
    body: JSON.stringify({ productId: body.productId.trim() }),
    cache: "no-store",
  }).catch(() => null);

  if (!upstream) return NextResponse.json({ message: "Could not connect to checkout. Please try again." }, { status: 502 });
  const payload = await upstream.json().catch(() => ({}));
  return NextResponse.json(payload, { status: upstream.status });
}
