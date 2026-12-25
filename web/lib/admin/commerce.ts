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

export interface AdminPaymentItem {
  productId: string | null;
  productName: string;
  sellerName: string;
  amount: number | null;
}

export interface AdminPayment {
  id: string;
  transactionId: string;
  orderId: string;
  buyerId: string | null;
  buyerName: string;
  buyerEmail: string;
  gateway: string;
  amount: number | null;
  currency: string;
  status: string;
  productIds: string[];
  productName: string;
  sellerName: string;
  items: AdminPaymentItem[];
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

/** MongoDB ids can be ObjectIds, strings, or numbers - normalize them all. */
function toIdString(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) {
    return value;
  }
  if (typeof value === "number") {
    return String(value);
  }
  if (value && typeof value === "object") {
    const text = String(value);
    return text && text !== "[object Object]" ? text : null;
  }
  return null;
}

function sellerNameOf(seller: unknown): string {
  if (typeof seller === "string") {
    return seller.trim();
  }
  if (isRecord(seller)) {
    return toStringValue(seller.name);
  }
  return "";
}

function normalizeOrder(value: unknown): AdminOrder | null {
  if (!isRecord(value)) {
    return null;
  }
  const id = toIdString(value._id) ?? toIdString(value.id);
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
  const id = toIdString(value._id) ?? toIdString(value.id);
  if (!id) {
    return null;
  }
  const user = nestedUser(value);
  const combined = user ? { ...user, ...value, user } : value;

  const rawItems = Array.isArray(value.items) ? value.items.filter(isRecord) : [];
  const items: AdminPaymentItem[] = rawItems.map((item) => {
    const amountCents = pickNumber(item, ["amountCents"]);
    return {
      productId: toIdString(item.productId),
      productName: pickString(item, ["productName", "name"]) || "Digital product",
      sellerName: "",
      amount: pickNumber(item, ["amount", "price", "total"]) ?? (amountCents !== null ? amountCents / 100 : null),
    };
  });

  const productIds = [
    toIdString(value.productId),
    ...(Array.isArray(value.productIds) ? value.productIds.map(toIdString) : []),
    ...items.map((item) => item.productId),
  ].filter((productId): productId is string => productId !== null);

  return {
    id,
    transactionId:
      pickString(combined, ["transactionId", "stripePaymentIntentId", "paymentIntentId", "stripeSessionId", "sessionId", "reference"]) || id,
    orderId: pickString(combined, ["orderId", "order_id"]),
    buyerId: toIdString(value.buyerId) ?? toIdString(value.userId),
    buyerName: pickString(combined, ["buyerName", "customerName", "userName", "name", "fullName"]),
    buyerEmail: pickString(combined, ["buyerEmail", "customerEmail", "userEmail", "email"]),
    gateway: pickString(combined, ["gateway", "provider", "paymentMethod", "method"]) || "stripe",
    amount: pickNumber(combined, ["amount", "total", "amountTotal", "amount_total"]),
    currency: pickString(combined, ["currency"]) || "usd",
    status: pickString(combined, ["status", "paymentStatus"]) || "unknown",
    productIds: [...new Set(productIds)],
    productName: pickString(combined, ["productName", "productTitle"]) || items[0]?.productName || "",
    sellerName: "",
    items,
    createdAt: toIsoDate(value.createdAt ?? value.paidAt ?? value.updatedAt),
  };
}

/**
 * Adds product, seller and buyer names to payment rows so the admin table can
 * show a complete purchase record in its details dropdown.
 */
async function enrichPayments(
  db: NonNullable<Awaited<ReturnType<typeof getAdminDb>>>,
  payments: AdminPayment[]
): Promise<AdminPayment[]> {
  const productIds = [...new Set(payments.flatMap((payment) => payment.productIds))];
  const buyerIds = [...new Set(payments.map((payment) => payment.buyerId).filter((id): id is string => Boolean(id)))];
  const buyerEmails = [...new Set(payments.map((payment) => payment.buyerEmail).filter(Boolean))];

  const productObjectIds = productIds.filter((id) => /^[a-f\d]{24}$/i.test(id)).map((id) => new ObjectId(id));
  const buyerObjectIds = buyerIds.filter((id) => /^[a-f\d]{24}$/i.test(id)).map((id) => new ObjectId(id));

  const buyerClauses: Record<string, unknown>[] = [];
  if (buyerObjectIds.length > 0) {
    buyerClauses.push({ _id: { $in: buyerObjectIds } });
  }
  if (buyerEmails.length > 0) {
    buyerClauses.push({ email: { $in: buyerEmails } });
  }

  const [products, buyers] = await Promise.all([
    productIds.length > 0
      ? db
          .collection("products")
          .find(
            { $or: [{ _id: { $in: productObjectIds } }, { slug: { $in: productIds } }] },
            { projection: { name: 1, slug: 1, seller: 1 } }
          )
          .toArray()
      : Promise.resolve([]),
    buyerClauses.length > 0
      ? db
          .collection("users")
          .find({ $or: buyerClauses }, { projection: { name: 1, email: 1 } })
          .toArray()
      : Promise.resolve([]),
  ]);

  const productMap = new Map<string, { name: string; sellerName: string }>();
  for (const product of products) {
    const info = {
      name: toStringValue(product.name) || "Digital product",
      sellerName: sellerNameOf(product.seller),
    };
    productMap.set(String(product._id), info);
    if (typeof product.slug === "string") {
      productMap.set(product.slug, info);
    }
  }

  const buyerById = new Map<string, string>();
  const buyerByEmail = new Map<string, string>();
  for (const buyer of buyers) {
    const name = toStringValue(buyer.name);
    buyerById.set(String(buyer._id), name);
    if (typeof buyer.email === "string") {
      buyerByEmail.set(buyer.email, name);
    }
  }

  return payments.map((payment) => {
    const paymentProducts = payment.productIds
      .map((productId) => productMap.get(productId))
      .filter((entry): entry is { name: string; sellerName: string } => Boolean(entry));
    const sellerNames = [...new Set(paymentProducts.map((entry) => entry.sellerName).filter(Boolean))];
    const items = payment.items.map((item, index) => ({
      ...item,
      productName: item.productName || paymentProducts[index]?.name || "Digital product",
      sellerName: paymentProducts[index]?.sellerName ?? sellerNames[0] ?? "",
    }));

    return {
      ...payment,
      items,
      productName: payment.productName || paymentProducts.map((entry) => entry.name).join(", "),
      sellerName: sellerNames.join(", "),
      buyerName:
        payment.buyerName ||
        (payment.buyerId ? buyerById.get(payment.buyerId) : undefined) ||
        buyerByEmail.get(payment.buyerEmail) ||
        "",
    };
  });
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

    const normalized = documents
      .map((document) => normalizePayment(sanitizeRecord(document as Record<string, unknown>)))
      .filter((payment): payment is AdminPayment => payment !== null);
    const enriched = await enrichPayments(db, normalized).catch(() => normalized);

    return {
      payments: enriched,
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
