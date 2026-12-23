import "server-only";

import { ObjectId, type Db } from "mongodb";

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

export interface PurchaseParty {
  name: string;
  email: string;
}

export interface PurchaseTimelineEntry {
  label: string;
  status: string;
  at: string | null;
}

export interface BuyerPurchaseDetail {
  id: string;
  orderId: string;
  status: PaymentStatusKind;
  rawStatus: string;
  currency: string;
  subtotal: number | null;
  discount: number | null;
  totalPaid: number | null;
  purchaseDate: string | null;
  gateway: string;
  transactionId: string;
  validationId: string;
  paymentMethod: string;
  validatedAt: string | null;
  buyer: PurchaseParty;
  seller: PurchaseParty;
  product: {
    id: string | null;
    name: string;
    fileType: string;
    fileName: string | null;
    price: number | null;
  };
  timeline: PurchaseTimelineEntry[];
}

export interface BuyerPurchaseDetailResult {
  purchase: BuyerPurchaseDetail | null;
  error: string | null;
}

/** How many stuck pending records a single page visit re-checks against Stripe. */
const MAX_RECONCILES = 5;

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function objectIdCandidate(value: string): ObjectId | null {
  return ObjectId.isValid(value) ? new ObjectId(value) : null;
}

/** Finds a document by id, tolerating ids stored as either strings or ObjectIds. */
function idFilter(id: string): Record<string, unknown> | null {
  if (!id) {
    return null;
  }
  const objectId = objectIdCandidate(id);
  return objectId ? { $or: [{ _id: objectId }, { _id: id }] } : { _id: id };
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
  const productIds = Array.isArray(document.productIds)
    ? document.productIds.filter((value): value is string => typeof value === "string")
    : [];
  const productName = text(document.productName) || "Digital product";

  return {
    id,
    transactionId:
      text(document.transactionId) ||
      text(document.stripePaymentIntentId) ||
      text(document.stripeSessionId) ||
      id,
    productId: document.productId != null ? String(document.productId) : null,
    productName: productIds.length > 1 ? `${productName} +${productIds.length - 1} more` : productName,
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

/** Resolves the payment method label from Stripe. Never exposes card details. */
async function getStripePaymentMethod(stripeSessionId: string): Promise<string> {
  if (!stripeSessionId) {
    return "N/A";
  }
  try {
    const session = await stripe.checkout.sessions.retrieve(stripeSessionId, {
      expand: ["payment_intent.payment_method"],
    });
    const intent = session.payment_intent;
    if (intent && typeof intent !== "string") {
      const method = intent.payment_method;
      if (method && typeof method !== "string") {
        return method.type ? method.type.replace(/_/g, " ") : "N/A";
      }
    }
  } catch {
    // Fall through to N/A when Stripe is unreachable or the session is gone.
  }
  return "N/A";
}

async function findUser(db: Db, id: string, email: string) {
  const objectId = objectIdCandidate(id);
  const clauses: Record<string, unknown>[] = [];
  if (objectId) {
    clauses.push({ _id: objectId });
  }
  if (email) {
    clauses.push({ email });
  }
  if (clauses.length === 0) {
    return null;
  }
  return db.collection("users").findOne(clauses.length === 1 ? clauses[0] : { $or: clauses });
}

/**
 * Loads one payment of the signed-in buyer with its product, both parties,
 * and transaction details. Ownership is enforced by the buyer filter, so a
 * buyer can never open someone else's order.
 */
export async function getBuyerPurchaseDetail(
  buyer: { id: string; email?: string | null },
  purchaseId: string
): Promise<BuyerPurchaseDetailResult> {
  if (!buyer.id || !ObjectId.isValid(purchaseId)) {
    return { purchase: null, error: null };
  }

  try {
    const db = await getDb();
    const filter = buyerPaymentFilter({ id: buyer.id, email: buyer.email ?? null });
    const document = await db
      .collection("payments")
      .findOne({ $and: [filter, { _id: new ObjectId(purchaseId) }] });
    if (!document) {
      return { purchase: null, error: null };
    }

    const productId = document.productId != null ? String(document.productId) : "";
    const productFilter = idFilter(productId);
    const product = productFilter ? await db.collection("products").findOne(productFilter) : null;

    const sellerRecord = product && isRecord(product.seller) ? product.seller : null;
    const sellerId = sellerRecord?._id != null ? String(sellerRecord._id) : "";
    const sellerName = sellerRecord ? text(sellerRecord.name) : "";
    const buyerId = document.buyerId != null ? String(document.buyerId) : "";
    const buyerEmail = text(document.buyerEmail) || text(document.customerEmail);

    const [buyerUser, sellerUser, paymentMethod] = await Promise.all([
      findUser(db, buyerId, buyerEmail),
      findUser(db, sellerId, ""),
      getStripePaymentMethod(text(document.stripeSessionId)),
    ]);

    const rawStatus =
      text(document.status) || text(document.paymentStatus) || text(document.checkoutStatus) || "unknown";
    const amountCents = toNumber(document.amountCents);
    const totalPaid = toNumber(document.amount) ?? toNumber(document.total) ?? (amountCents !== null ? amountCents / 100 : null);
    const discount = toNumber(document.discount);
    const subtotal = toNumber(document.subtotal) ?? (totalPaid !== null ? totalPaid + (discount ?? 0) : null);
    const createdAt = toDate(document.createdAt);
    const paidAt = toDate(document.paidAt);
    const updatedAt = toDate(document.updatedAt);
    const purchaseDate = paidAt ?? createdAt ?? updatedAt;

    const timeline: PurchaseTimelineEntry[] = [
      { label: "Order placed", status: "pending", at: createdAt?.toISOString() ?? null },
      { label: "Payment completed", status: rawStatus, at: paidAt?.toISOString() ?? null },
      { label: "Last updated", status: rawStatus, at: updatedAt?.toISOString() ?? null },
    ]
      .filter((entry) => entry.at !== null)
      .sort((a, b) => (a.at ?? "").localeCompare(b.at ?? ""));

    return {
      purchase: {
        id: String(document._id),
        orderId: text(document.orderId) || String(document._id),
        status: classifyPaymentStatus(rawStatus),
        rawStatus,
        currency: (text(document.currency) || "usd").toUpperCase(),
        subtotal,
        discount,
        totalPaid,
        purchaseDate: purchaseDate ? purchaseDate.toISOString() : null,
        gateway: text(document.gateway) || text(document.provider) || "stripe",
        transactionId:
          text(document.transactionId) || text(document.stripePaymentIntentId) || text(document.paymentIntentId) || "N/A",
        validationId: text(document.validationId) || text(document.stripeSessionId) || "N/A",
        paymentMethod,
        validatedAt: paidAt ? paidAt.toISOString() : null,
        buyer: {
          name: text(buyerUser?.name) || "DoomMart buyer",
          email: text(buyerUser?.email) || buyerEmail || "N/A",
        },
        seller: {
          name: text(sellerUser?.name) || sellerName || "DoomMart seller",
          email: text(sellerUser?.email) || "N/A",
        },
        product: {
          id: productId || null,
          name: text(product?.name) || text(document.productName) || "Digital product",
          fileType: text(product?.fileType) || "Digital download",
          fileName: text(product?.digitalFileName) || null,
          price: totalPaid,
        },
        timeline,
      },
      error: null,
    };
  } catch {
    return { purchase: null, error: "Unable to load this order right now. Check the database connection." };
  }
}
