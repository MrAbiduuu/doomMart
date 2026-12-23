import "server-only";

import { randomInt } from "node:crypto";
import type Stripe from "stripe";

import { removePurchasedFromCart } from "@/lib/cart";
import { getDb } from "@/lib/db/mongodb";
import { orderDocumentSchema, paymentDocumentSchema } from "@/lib/validation";

export interface RecordedPayment {
  sessionId: string;
  transactionId: string;
  amount: number;
  currency: string;
  buyerEmail: string | null;
  productId: string | null;
}

export interface PendingCheckoutItem {
  productId: string;
  productName: string;
  amountCents: number;
}

export interface PendingCheckoutInput {
  sessionId: string;
  buyerId: string;
  buyerEmail: string | null;
  productId: string;
  productName: string;
  amountCents: number;
  currency: string;
  /** All products in the checkout (cart checkouts can have several). */
  items?: PendingCheckoutItem[];
}

const ORDER_ID_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Short human-readable order reference, e.g. `DM-7KQ2M9XA-4831`. */
function createOrderId(): string {
  let body = "";
  for (let index = 0; index < 8; index += 1) {
    body += ORDER_ID_ALPHABET[randomInt(ORDER_ID_ALPHABET.length)];
  }
  return `DM-${body}-${randomInt(1000, 10000)}`;
}

/**
 * Saves a `pending` payment row as soon as Stripe Checkout starts, so the
 * purchase is visible in the buyer dashboard before the success page is
 * reached. `recordStripePayment` later upgrades the same row (same
 * `stripeSessionId`) to `paid`.
 */
export async function recordPendingCheckout(input: PendingCheckoutInput): Promise<void> {
  const now = new Date();
  const document: Record<string, unknown> = {
    stripeSessionId: input.sessionId,
    buyerId: input.buyerId,
    buyerEmail: input.buyerEmail,
    customerEmail: input.buyerEmail,
    productId: input.productId,
    productName: input.productName,
    gateway: "stripe",
    provider: "stripe",
    amount: input.amountCents / 100,
    amountCents: input.amountCents,
    currency: input.currency.toLowerCase(),
    status: "pending",
    paymentStatus: "unpaid",
    checkoutStatus: "open",
    updatedAt: now,
  };

  if (input.items && input.items.length > 0) {
    document.items = input.items;
    document.productIds = input.items.map((item) => item.productId);
    document.productNames = input.items.map((item) => item.productName);
  }

  try {
    const db = await getDb();
    await db.collection("payments").updateOne(
      { stripeSessionId: input.sessionId },
      { $set: document, $setOnInsert: { orderId: createOrderId(), createdAt: now } },
      { upsert: true }
    );
  } catch {
    // Bookkeeping only: a database hiccup must not block checkout.
  }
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

  // Products covered by this payment - used to clean the buyer's cart.
  const purchasedIds = new Set<string>();
  if (productId) {
    purchasedIds.add(productId);
  }
  for (const id of (session.metadata?.productIds ?? "").split(",")) {
    const trimmed = id.trim();
    if (trimmed) {
      purchasedIds.add(trimmed);
    }
  }

  const document: Record<string, unknown> = {
    stripeSessionId: session.id,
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
  if (paymentIntentId) {
    document.stripePaymentIntentId = paymentIntentId;
  }
  // Never overwrite details saved at checkout start with missing Stripe data
  // (webhook events, for example, don't include expanded line items).
  for (const key of ["buyerId", "buyerEmail", "customerEmail", "productId", "productName"]) {
    if (document[key] == null) {
      delete document[key];
    }
  }

  if (!paymentDocumentSchema.safeParse(document).success) {
    return null;
  }

  try {
    const db = await getDb();
    const payments = db.collection("payments");

    // Verify the paid amount and currency against the checkout we started.
    const existing = await payments.findOne(
      { stripeSessionId: session.id },
      { projection: { orderId: 1, amountCents: 1, currency: 1, items: 1 } }
    );
    const existingCents = typeof existing?.amountCents === "number" ? existing.amountCents : null;
    if (existingCents !== null && existingCents !== amountCents) {
      await payments.updateOne(
        { stripeSessionId: session.id },
        { $set: { status: "amount_mismatch", updatedAt: now } }
      );
      return null;
    }
    const expectedCurrency = (typeof existing?.currency === "string" ? existing.currency : "usd").toLowerCase();
    if (currency !== expectedCurrency) {
      await payments.updateOne(
        { stripeSessionId: session.id },
        { $set: { status: "currency_mismatch", updatedAt: now } }
      );
      return null;
    }

    await payments.updateOne(
      { stripeSessionId: session.id },
      { $set: document, $setOnInsert: { orderId: createOrderId(), createdAt: now } },
      { upsert: true }
    );

    // Orders are created only from this verified payment event.
    const saved = await payments.findOne(
      { stripeSessionId: session.id },
      { projection: { orderId: 1, items: 1 } }
    );
    const orderId = typeof saved?.orderId === "string" && saved.orderId ? saved.orderId : createOrderId();
    const orderItems = Array.isArray(saved?.items)
      ? saved.items
      : [{ productId, productName, amountCents }];
    const orderFields = {
      orderId,
      buyerId,
      buyerEmail,
      customerEmail: buyerEmail,
      items: orderItems,
      total: amountCents / 100,
      amountCents,
      currency,
      paymentStatus: "paid",
      orderStatus: "paid",
      status: "paid",
      transactionId,
      updatedAt: now,
    };
    if (orderDocumentSchema.safeParse(orderFields).success) {
      await db.collection("orders").updateOne(
        { stripeSessionId: session.id },
        { $set: orderFields, $setOnInsert: { _id: orderId, createdAt: now } },
        { upsert: true }
      );
    }
  } catch {
    return null;
  }

  // Checked-out products leave the cart once the payment is verified.
  if (buyerId && purchasedIds.size > 0) {
    await removePurchasedFromCart(buyerId, [...purchasedIds]);
  }

  return {
    sessionId: session.id,
    transactionId,
    amount: amountCents / 100,
    currency,
    buyerEmail,
    productId,
  };
}
