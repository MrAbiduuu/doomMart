/**
 * Shared helpers for reading payment documents.
 *
 * Payment records have been written by more than one code path over time, so
 * field names and status labels vary. These helpers normalise them.
 */

export type PaymentStatusKind = "paid" | "pending" | "failed" | "refunded" | "unknown";

const REFUNDED = /refund|dispute|chargeback/i;
const FAILED = /fail|declin|cancel|expire|error/i;
const PENDING = /pending|processing|await|open|unpaid|incomplete/i;
const PAID = /paid|succeed|complete|verified|settled|approved/i;

/**
 * Maps a raw status label to a small set of buckets.
 *
 * Order matters: "unpaid" and "incomplete" contain the word "paid"/"complete",
 * so pending patterns are checked before paid patterns.
 */
export function classifyPaymentStatus(status: unknown): PaymentStatusKind {
  const label = typeof status === "string" ? status.trim() : "";
  if (!label) {
    return "unknown";
  }
  if (REFUNDED.test(label)) {
    return "refunded";
  }
  if (FAILED.test(label)) {
    return "failed";
  }
  if (PENDING.test(label)) {
    return "pending";
  }
  if (PAID.test(label)) {
    return "paid";
  }
  return "unknown";
}

export function isPaidPaymentStatus(status: unknown): boolean {
  return classifyPaymentStatus(status) === "paid";
}

/** Matches payment documents that belong to this buyer, across legacy field names. */
export function buyerPaymentFilter(buyer: { id: string; email: string | null }): Record<string, unknown> {
  const clauses: Record<string, unknown>[] = [];
  if (buyer.id) {
    clauses.push({ buyerId: buyer.id }, { userId: buyer.id });
  }
  if (buyer.email) {
    clauses.push(
      { buyerEmail: buyer.email },
      { customerEmail: buyer.email },
      { userEmail: buyer.email },
      { email: buyer.email },
      { "user.email": buyer.email }
    );
  }
  return clauses.length > 0 ? { $or: clauses } : { _id: null };
}

export function toNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) {
    return Number(value);
  }
  return null;
}

export function toDate(value: unknown): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value === "string" || typeof value === "number") {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  return null;
}
