import { NextResponse } from "next/server";
import type Stripe from "stripe";

import { recordStripePayment } from "@/lib/payments";
import { stripe } from "@/lib/stripe";

export const runtime = "nodejs";

/**
 * Stripe webhook endpoint - the documented way to fulfill orders reliably:
 * https://docs.stripe.com/webhooks
 *
 * Configure it in the Stripe Dashboard (or with the Stripe CLI) pointing at
 * `/api/webhooks/stripe` and set STRIPE_WEBHOOK_SECRET in the environment.
 */
export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json({ message: "Stripe webhooks are not configured." }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ message: "Missing Stripe signature." }, { status: 400 });
  }

  const payload = await request.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  } catch {
    return NextResponse.json({ message: "Invalid Stripe signature." }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      await recordStripePayment(event.data.object);
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}
