import { NextResponse } from "next/server";

import { getServerSession } from "@/lib/auth-session";
import { getProductById } from "@/lib/home/products";
import { recordPendingCheckout } from "@/lib/payments";
import { getUserRole } from "@/lib/rbac";
import { stripe } from "@/lib/stripe";

export const runtime = "nodejs";

/** Stripe's minimum USD charge. */
const MIN_CHARGE_CENTS = 50;

function getSiteOrigin(request: Request): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL || process.env.BETTER_AUTH_URL;
  if (configured) {
    return configured.replace(/\/$/, "");
  }
  return new URL(request.url).origin;
}

function getAbsoluteImage(product: { imageURL?: string; thumbnail?: string; image?: string }): string | null {
  const candidate = product.imageURL || product.thumbnail || product.image;
  return candidate && /^https?:\/\//i.test(candidate) ? candidate : null;
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session?.user || getUserRole(session.user) !== "buyer") {
    return NextResponse.json({ message: "Buyer sign-in is required." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { productId?: unknown } | null;
  if (!body || typeof body.productId !== "string" || !body.productId.trim()) {
    return NextResponse.json({ message: "A product is required for checkout." }, { status: 400 });
  }
  const productId = body.productId.trim();

  // Price and availability always come from the server, never from the client.
  const { product } = await getProductById(productId);
  if (!product) {
    return NextResponse.json({ message: "This product is no longer available." }, { status: 404 });
  }
  if (product.status && product.status !== "approved") {
    return NextResponse.json({ message: "This product is not available for checkout." }, { status: 409 });
  }
  if (typeof product.price !== "number" || !Number.isFinite(product.price) || product.price <= 0) {
    return NextResponse.json({ message: "This product has no valid price." }, { status: 409 });
  }
  const unitAmount = Math.round(product.price * 100);
  if (unitAmount < MIN_CHARGE_CENTS) {
    return NextResponse.json({ message: "This product is priced below Stripe's minimum charge." }, { status: 409 });
  }

  const origin = getSiteOrigin(request);
  const image = getAbsoluteImage(product);

  try {
    const checkout = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: session.user.email || undefined,
      client_reference_id: session.user.id,
      metadata: {
        buyerId: session.user.id,
        productId,
      },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: unitAmount,
            product_data: {
              name: product.name,
              ...(image ? { images: [image] } : {}),
            },
          },
        },
      ],
      success_url: `${origin}/payments/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/payments/cancelled?productId=${encodeURIComponent(productId)}`,
    });

    if (!checkout.url) {
      return NextResponse.json({ message: "Stripe did not return a checkout URL." }, { status: 502 });
    }

    // Track the purchase as pending right away; the success page or the
    // Stripe webhook marks the same record as paid.
    await recordPendingCheckout({
      sessionId: checkout.id,
      buyerId: session.user.id,
      buyerEmail: session.user.email || null,
      productId,
      productName: product.name,
      amountCents: unitAmount,
      currency: "usd",
    });

    return NextResponse.json({ url: checkout.url });
  } catch (error) {
    console.error("Stripe checkout session creation failed:", error);
    return NextResponse.json({ message: "We couldn't start secure checkout. Please try again." }, { status: 502 });
  }
}
