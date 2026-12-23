import "server-only";

import type { Db } from "mongodb";

import { getDb } from "@/lib/db/mongodb";
import { recordStripePayment } from "@/lib/payments";
import { stripe } from "@/lib/stripe";

import {
  buyerPaymentFilter,
  classifyPaymentStatus,
  toDate,
  toNumber,
  type PaymentStatusKind,
} from "./payment-records";

export interface BuyerPurchase {
  id: string;
  transactionId: string;
  productId: string | null;
  productName: string;
  amount: number | null;
  currency: string;
  status: PaymentStatusKind;
  rawStatus: string;
  date: string | null;
}

export interface BuyerPurchasesResult {
  purchases: BuyerPurchase[];
  error: string | null;
}

/** How many stuck pending records a single page visit re-checks against Stripe. */
const MAX_RECONCILES = 5;

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Re-checks pending Stripe payments with Stripe directly. This heals records
 * left behind when a buyer paid but never returned to the success page (or
 * when the webhook is not configured).
 */
async function reconcilePendingPayments(db: Db, filter: Record<string, unknown>): Promise<void> {
  const pending = await db
    .collection("payments")
    .find({ ...filter, status: "pending", stripeSessionId: { $type: "string" } })
    .limit(MAX_RECONCILES)
    .toArray();

  for (const document of pending) {
    try {
      const session = await stripe.checkout.sessions.retrieve(String(document.stripeSessionId), {
        expand: ["line_items"],
      });
      if (session.payment_status === "paid") {
        await recordStripePayment(session);
      } else if (session.status === "expired") {
        await db.collection("payments").updateOne(
          { _id: document._id },
          { $set: { status: "expired", paymentStatus: session.payment_status, updatedAt: new Date() } }
        );
      }
    } catch {
      // Leave this record untouched; the next visit retries.
    }
  }
}

function normalizePurchase(document: Record<string, unknown>): BuyerPurchase {
  const id = document._id != null ? String(document._id) : "";
  const rawStatus =
    text(document.status) || text(document.paymentStatus) || text(document.checkoutStatus) || "unknown";
  const amountCents = toNumber(document.amountCents);
  const date =
    toDate(document.paidAt) ?? toDate(document.createdAt) ?? toDate(document.updatedAt) ?? null;

  return {
    id,
    transactionId:
      text(document.transactionId) ||
      text(document.stripePaymentIntentId) ||
      text(document.stripeSessionId) ||
      id,
    productId: document.productId != null ? String(document.productId) : null,
    productName: text(document.productName) || "Digital product",
    amount: toNumber(document.amount) ?? toNumber(document.total) ?? (amountCents !== null ? amountCents / 100 : null),
    currency: (text(document.currency) || "usd").toUpperCase(),
    status: classifyPaymentStatus(rawStatus),
    rawStatus,
    date: date ? date.toISOString() : null,
  };
}

export async function getBuyerPurchases(buyer: {
  id: string;
  email?: string | null;
}): Promise<BuyerPurchasesResult> {
  if (!buyer.id) {
    return { purchases: [], error: null };
  }

  try {
    const db = await getDb();
    const filter = buyerPaymentFilter({ id: buyer.id, email: buyer.email ?? null });
    await reconcilePendingPayments(db, filter);

    const documents = await db
      .collection("payments")
      .find(filter)
      .sort({ paidAt: -1, createdAt: -1 })
      .limit(200)
      .toArray();

    return {
      purchases: documents.map((document) => normalizePurchase(document as Record<string, unknown>)),
      error: null,
    };
  } catch {
    return { purchases: [], error: "Unable to load your purchases right now. Check the database connection." };
  }
}
