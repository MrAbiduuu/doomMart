import "server-only";

import { ObjectId } from "mongodb";

import { fetchAdminApi } from "./api";
import { escapeRegex, getAdminDb, isRecord, sanitizeRecord, toIsoDate, toNumberValue, toStringValue } from "./mongo";

export interface AdminOrder {
  id: string;
  buyerName: string;
  buyerEmail: string;
  total: number | null;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string | null;
}

export interface AdminPayment {
  id: string;
  transactionId: string;
  orderId: string;
  buyerEmail: string;
  gateway: string;
  amount: number | null;
  currency: string;
  status: string;
  createdAt: string | null;
}

export interface AdminOrdersResult {
  orders: AdminOrder[];
  total: number;
  error: string | null;
}

export interface AdminPaymentsResult {
  payments: AdminPayment[];
  total: number;
  verifiedAmount: number | null;
  error: string | null;
}

export interface CommerceQuery {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
}

const PAID_STATUS = /paid|succeed|complete|verified|settled/i;

function pickString(source: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const value = toStringValue(source[key]);
    if (value) {
      return value;
    }
  }
  return "";
}

function pickNumber(source: Record<string, unknown>, keys: string[]): number | null {
  for (const key of keys) {
    const value = toNumberValue(source[key]);
    if (value !== null) {
      return value;
    }
  }
  return null;
}

function nestedUser(source: Record<string, unknown>): Record<string, unknown> | null {
  return isRecord(source.user) ? source.user : null;
}

function normalizeOrder(value: unknown): AdminOrder | null {
  if (!isRecord(value)) {
    return null;
  }
  const id = typeof value._id === "string" ? value._id : typeof value.id === "string" ? value.id : null;
  if (!id) {
    return null;
  }
  const user = nestedUser(value);
  const combined = user ? { ...user, ...value, user } : value;
  return {
    id,
    buyerName: pickString(combined, ["buyerName", "customerName", "userName", "name", "fullName"]),
    buyerEmail: pickString(combined, ["buyerEmail", "customerEmail", "userEmail", "email"]),
    total: pickNumber(combined, ["total", "totalAmount", "grandTotal", "amount", "orderTotal"]),
    paymentStatus: pickString(combined, ["paymentStatus", "payment_state"]) || "unknown",
    orderStatus: pickString(combined, ["orderStatus", "status", "order_state"]) || "unknown",
    createdAt: toIsoDate(value.createdAt ?? value.orderDate ?? value.paidAt),
  };
}

function normalizePayment(value: unknown): AdminPayment | null {
  if (!isRecord(value)) {
    return null;
  }
  const id = typeof value._id === "string" ? value._id : typeof value.id === "string" ? value.id : null;
  if (!id) {
    return null;
  }
  const user = nestedUser(value);
  const combined = user ? { ...user, ...value, user } : value;
  return {
    id,
    transactionId:
      pickString(combined, ["transactionId", "stripePaymentIntentId", "paymentIntentId", "stripeSessionId", "sessionId", "reference"]) || id,
    orderId: pickString(combined, ["orderId", "order_id"]),
    buyerEmail: pickString(combined, ["buyerEmail", "customerEmail", "userEmail", "email"]),
    gateway: pickString(combined, ["gateway", "provider", "paymentMethod", "method"]) || "stripe",
    amount: pickNumber(combined, ["amount", "total", "amountTotal", "amount_total"]),
    currency: pickString(combined, ["currency"]) || "usd",
    status: pickString(combined, ["status", "paymentStatus"]) || "unknown",
    createdAt: toIsoDate(value.createdAt ?? value.paidAt ?? value.updatedAt),
  };
}

function objectIdCandidate(value: string): ObjectId | null {
  return /^[a-f\d]{24}$/i.test(value) ? new ObjectId(value) : null;
}

async function getOrdersFromDatabase(query: CommerceQuery): Promise<AdminOrdersResult> {
  const db = await getAdminDb();
  if (!db) {
    return { orders: [], total: 0, error: "Unable to load orders right now." };
  }

  const orders = db.collection("orders");
  const clauses: Record<string, unknown>[] = [];
  if (query.status) {
    clauses.push({ $or: [{ status: query.status }, { orderStatus: query.status }, { paymentStatus: query.status }] });
  }
  if (query.search) {
    const regex = { $regex: escapeRegex(query.search), $options: "i" };
    const id = objectIdCandidate(query.search);
    clauses.push({
      $or: [
        ...(id ? [{ _id: id }] : []),
        { userEmail: regex },
        { buyerEmail: regex },
        { customerEmail: regex },
        { email: regex },
        { "user.email": regex },
      ],
    });
  }
  const filter = clauses.length > 0 ? { $and: clauses } : {};
  const page = query.page && query.page > 0 ? query.page : 1;
  const limit = query.limit && query.limit > 0 ? query.limit : 10;

  try {
    const [documents, total] = await Promise.all([
      orders.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
      orders.countDocuments(filter),
    ]);
    return {
      orders: documents
        .map((document) => normalizeOrder(sanitizeRecord(document as Record<string, unknown>)))
        .filter((order): order is AdminOrder => order !== null),
      total,
      error: null,
    };
  } catch {
    return { orders: [], total: 0, error: "Unable to load orders right now." };
  }
}

async function getPaymentsFromDatabase(query: CommerceQuery): Promise<AdminPaymentsResult> {
  const db = await getAdminDb();
  if (!db) {
    return { payments: [], total: 0, verifiedAmount: null, error: "Unable to load payments right now." };
  }

  const payments = db.collection("payments");
  const clauses: Record<string, unknown>[] = [];
  if (query.status) {
    clauses.push({ status: query.status });
  }
  if (query.search) {
    const regex = { $regex: escapeRegex(query.search), $options: "i" };
    const id = objectIdCandidate(query.search);
    clauses.push({
      $or: [
        ...(id ? [{ _id: id }] : []),
        { transactionId: regex },
        { stripeSessionId: regex },
        { stripePaymentIntentId: regex },
        { paymentIntentId: regex },
        { orderId: regex },
      ],
    });
  }
  const filter = clauses.length > 0 ? { $and: clauses } : {};
  const page = query.page && query.page > 0 ? query.page : 1;
  const limit = query.limit && query.limit > 0 ? query.limit : 10;

  try {
    const [documents, total, revenueRows] = await Promise.all([
      payments.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
      payments.countDocuments(filter),
      payments
        .aggregate([
          { $match: { status: { $nin: ["failed", "canceled", "cancelled", "refunded"] } } },
          { $group: { _id: null, total: { $sum: { $ifNull: ["$amount", 0] } } } },
        ])
        .toArray()
        .catch(() => []),
    ]);
    const verifiedAmount =
      revenueRows.length > 0 && typeof (revenueRows[0] as { total?: unknown }).total === "number"
        ? ((revenueRows[0] as { total: number }).total)
        : 0;

    return {
      payments: documents
        .map((document) => normalizePayment(sanitizeRecord(document as Record<string, unknown>)))
        .filter((payment): payment is AdminPayment => payment !== null),
      total,
      verifiedAmount,
      error: null,
    };
  } catch {
    return { payments: [], total: 0, verifiedAmount: null, error: "Unable to load payments right now." };
  }
}

function buildQuery(query: CommerceQuery, searchKey = "q"): Record<string, string> {
  const params: Record<string, string> = {};
  if (query.search?.trim()) {
    params[searchKey] = query.search.trim();
  }
  if (query.status?.trim()) {
    params.status = query.status.trim();
  }
  if (query.page && query.page > 0) {
    params.page = String(query.page);
  }
  if (query.limit && query.limit > 0) {
    params.limit = String(query.limit);
  }
  return params;
}

export async function getAdminOrders(query: CommerceQuery = {}): Promise<AdminOrdersResult> {
  try {
    const response = await fetchAdminApi("/api/v1/admin/orders", buildQuery(query));
    if (response.ok) {
      const payload: unknown = await response.json();
      const list = Array.isArray(payload)
        ? payload
        : isRecord(payload)
          ? Array.isArray(payload.orders)
            ? payload.orders
            : Array.isArray(payload.data)
              ? payload.data
              : Array.isArray(payload.items)
                ? payload.items
                : []
          : [];
      const orders = list.map(normalizeOrder).filter((order): order is AdminOrder => order !== null);
      return {
        orders,
        total: isRecord(payload) && typeof payload.total === "number" ? payload.total : orders.length,
        error: null,
      };
    }
  } catch {
    // Admin orders endpoint unavailable: fall back to a direct read-only query.
  }
  return getOrdersFromDatabase(query);
}

export async function getAdminPayments(query: CommerceQuery = {}): Promise<AdminPaymentsResult> {
  try {
    const response = await fetchAdminApi("/api/v1/admin/payments", buildQuery(query));
    if (response.ok) {
      const payload: unknown = await response.json();
      const list = Array.isArray(payload)
        ? payload
        : isRecord(payload)
          ? Array.isArray(payload.payments)
            ? payload.payments
            : Array.isArray(payload.data)
              ? payload.data
              : Array.isArray(payload.items)
                ? payload.items
                : []
          : [];
      const payments = list.map(normalizePayment).filter((payment): payment is AdminPayment => payment !== null);
      const verifiedAmount =
        isRecord(payload) && typeof payload.verifiedAmount === "number" ? payload.verifiedAmount : null;
      return {
        payments,
        total: isRecord(payload) && typeof payload.total === "number" ? payload.total : payments.length,
        verifiedAmount,
        error: null,
      };
    }
  } catch {
    // Admin payments endpoint unavailable: fall back to a direct read-only query.
  }
  return getPaymentsFromDatabase(query);
}

export function isPaidStatus(status: string): boolean {
  return PAID_STATUS.test(status);
}
