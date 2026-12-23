import { NextResponse } from "next/server";

import { getServerSession } from "@/lib/auth-session";
import { getCart } from "@/lib/cart";
import { getProductById } from "@/lib/home/products";
import { recordPendingCheckout } from "@/lib/payments";
import { getUserRole } from "@/lib/rbac";
import { stripe } from "@/lib/stripe";
import { checkoutRequestSchema } from "@/lib/validation";

export const runtime = "nodejs";

/** Stripe's minimum USD charge. */
const MIN_CHARGE_CENTS = 50;
/** Stripe metadata values are capped at 500 characters. */
const MAX_METADATA_LENGTH = 480;

interface CheckoutItem {
  productId: string;
  name: string;
  unitAmount: number;
  image: string | null;
}

function getSiteOrigin(request: Request): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL || process.env.BETTER_AUTH_URL;
  if (configured) {
    return configured.replace(/\/$/, "");
  }
  return new URL(request.url).origin;
}

function getAbsoluteImage(source: { imageURL?: string; thumbnail?: string; image?: string }): string | null {
  const candidate = source.imageURL || source.thumbnail || source.image;
  return candidate && /^https?:\/\//i.test(candidate) ? candidate : null;
}

function invalidItem(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session?.user || getUserRole(session.user) !== "buyer") {
    return NextResponse.json({ message: "Buyer sign-in is required." }, { status: 401 });
  }

  const parsed = checkoutRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return invalidItem("A product is required for checkout.", 400);
  }
  const fromCart = "fromCart" in parsed.data;

  const items: CheckoutItem[] = [];

  if (fromCart) {
    // Cart prices come from the products collection (via getCart), never the client.
    const cart = await getCart(session.user.id);
    if (cart.error) {
      return invalidItem(cart.error, 500);
    }
    for (const entry of cart.items) {
      if (!entry.available || entry.price === null) {
        continue;
      }
      const unitAmount = Math.round(entry.price * 100);
      if (unitAmount < MIN_CHARGE_CENTS) {
        continue;
      }
      items.push({
        productId: entry.productId,
        name: entry.name,
        unitAmount,
        image: entry.image,
      });
    }
    if (items.length === 0) {
      return invalidItem("Your cart has no available products to check out.", 409);
    }
  } else {
    const productId = "productId" in parsed.data ? parsed.data.productId : "";

    const { product } = await getProductById(productId);
    if (!product) {
      return invalidItem("This product is no longer available.", 404);
    }
    if (product.status && product.status !== "approved") {
      return invalidItem("This product is not available for checkout.", 409);
    }
    if (typeof product.price !== "number" || !Number.isFinite(product.price) || product.price <= 0) {
      return invalidItem("This product has no valid price.", 409);
    }
    const unitAmount = Math.round(product.price * 100);
    if (unitAmount < MIN_CHARGE_CENTS) {
      return invalidItem("This product is priced below Stripe's minimum charge.", 409);
    }

    items.push({
      productId,
      name: product.name,
      unitAmount,
      image: getAbsoluteImage(product),
    });
  }

  // One line per product; a product can only appear once.
  const uniqueItems = [...new Map(items.map((item) => [item.productId, item])).values()];
  const totalCents = uniqueItems.reduce((sum, item) => sum + item.unitAmount, 0);

  const origin = getSiteOrigin(request);
  const joinedProductIds = uniqueItems.map((item) => item.productId).join(",");

  const metadata: Record<string, string> = {
    buyerId: session.user.id,
    source: fromCart ? "cart" : "buy_now",
    productIds: joinedProductIds.slice(0, MAX_METADATA_LENGTH),
  };
  if (uniqueItems.length === 1) {
    metadata.productId = uniqueItems[0].productId;
  }

  try {
    const checkout = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: session.user.email || undefined,
      client_reference_id: session.user.id,
      metadata,
      line_items: uniqueItems.map((item) => ({
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: item.unitAmount,
          product_data: {
            name: item.name,
            ...(item.image ? { images: [item.image] } : {}),
          },
        },
      })),
      success_url: `${origin}/payments/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: fromCart
        ? `${origin}/cart?status=cancelled`
        : `${origin}/payments/cancelled?productId=${encodeURIComponent(uniqueItems[0].productId)}`,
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
      productId: uniqueItems[0].productId,
      productName: uniqueItems[0].name,
      amountCents: totalCents,
      currency: "usd",
      items: uniqueItems.map((item) => ({
        productId: item.productId,
        productName: item.name,
        amountCents: item.unitAmount,
      })),
    });

    return NextResponse.json({ url: checkout.url });
  } catch (error) {
    console.error("Stripe checkout session creation failed:", error);
    return NextResponse.json({ message: "We couldn't start secure checkout. Please try again." }, { status: 502 });
  }
}
