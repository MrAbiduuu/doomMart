import "server-only";

import type Stripe from "stripe";

import { getDb } from "@/lib/db/mongodb";

export interface RecordedPayment {
  sessionId: string;
  transactionId: string;
  amount: number;
  currency: string;
  buyerEmail: string | null;
  productId: string | null;
}

function referenceId(value: string | { id: string } | null): string | null {
  if (!value) {
    return null;
  }
  return typeof value === "string" ? value : value.id;
}

export function isPaidCheckoutSession(session: Stripe.Checkout.Session): boolean {
  return session.payment_status === "paid" && session.amount_total !== null;
}

/**
 * Persists a paid Stripe Checkout Session into the `payments` collection.
 *
 * Idempotent: keyed by the Stripe session id, so the success page and the
 * webhook can both call this for the same payment without duplicating rows.
 * The document uses the field names the admin payments dashboard reads.
 */
export async function recordStripePayment(session: Stripe.Checkout.Session): Promise<RecordedPayment | null> {
  if (!isPaidCheckoutSession(session)) {
    return null;
  }

  const amountCents = session.amount_total ?? 0;
  const currency = (session.currency ?? "usd").toLowerCase();
  const paymentIntentId = referenceId(session.payment_intent);
  const transactionId = paymentIntentId ?? session.id;
  const buyerEmail = session.customer_details?.email ?? session.customer_email ?? null;
  const buyerId = session.metadata?.buyerId ?? session.client_reference_id ?? null;
  const productId = session.metadata?.productId ?? null;
  const productName = session.line_items?.data[0]?.description ?? null;
  const now = new Date();

  const document = {
    stripeSessionId: session.id,
    stripePaymentIntentId: paymentIntentId,
    transactionId,
    buyerId,
    buyerEmail,
    customerEmail: buyerEmail,
    productId,
    productName,
    gateway: "stripe",
    provider: "stripe",
    amount: amountCents / 100,
    amountCents,
    currency,
    status: "paid",
    paymentStatus: session.payment_status,
    checkoutStatus: session.status,
    paidAt: now,
    updatedAt: now,
  };

  try {
    const db = await getDb();
    await db.collection("payments").updateOne(
      { stripeSessionId: session.id },
      { $set: document, $setOnInsert: { createdAt: now } },
      { upsert: true }
    );
  } catch {
    return null;
  }

  return {
    sessionId: session.id,
    transactionId,
    amount: document.amount,
    currency,
    buyerEmail,
    productId,
  };
}
