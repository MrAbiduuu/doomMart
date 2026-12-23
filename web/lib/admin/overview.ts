import "server-only";

import { fetchAdminApi } from "./api";
import { getAdminDb, isRecord, toNumberValue } from "./mongo";

export interface AdminMonthlyPoint {
  month: string;
  sales: number;
  revenue: number;
}

export interface AdminCountPoint {
  month: string;
  count: number;
}

export interface AdminCategoryPoint {
  category: string;
  count: number;
}

export interface AdminRolePoint {
  role: string;
  count: number;
}

export interface AdminOverviewData {
  totalUsers: number | null;
  totalSellers: number | null;
  totalBuyers: number | null;
  totalProducts: number | null;
  pendingProducts: number | null;
  totalOrders: number | null;
  verifiedRevenue: number | null;
  monthly: AdminMonthlyPoint[];
  registrations: AdminCountPoint[];
  categories: AdminCategoryPoint[];
  roleBreakdown: AdminRolePoint[];
  error: string | null;
}

function numberFrom(container: Record<string, unknown> | null, keys: string[]): number | null {
  if (!container) {
    return null;
  }
  for (const key of keys) {
    const value = toNumberValue(container[key]);
    if (value !== null) {
      return value;
    }
  }
  return null;
}

function extractList(payload: unknown, keys: string[]): unknown[] {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (isRecord(payload)) {
    for (const key of keys) {
      if (Array.isArray(payload[key])) {
        return payload[key];
      }
    }
  }
  return [];
}

/** Staff roles are managed separately and are not part of the marketplace user breakdown. */
const STAFF_ROLES = new Set(["admin"]);

function normalizeRoleKey(value: string): string {
  const key = value.trim().toLowerCase().replace(/[\s_-]+/g, "");
  return key.endsWith("s") ? key.slice(0, -1) : key;
}

/** Merges raw role/count rows into a normalized, staff-free breakdown. */
function toRolePoints(rows: Array<{ role: string; count: number | null }>): AdminRolePoint[] {
  const merged = new Map<string, number>();
  for (const row of rows) {
    const role = normalizeRoleKey(row.role);
    if (!role || row.count === null || !Number.isFinite(row.count)) {
      continue;
    }
    merged.set(role, (merged.get(role) ?? 0) + row.count);
  }
  return [...merged.entries()]
    .filter(([role]) => !STAFF_ROLES.has(role))
    .map(([role, count]) => ({ role, count }))
    .sort((a, b) => b.count - a.count);
}

async function aggregateSafe<T>(
  db: NonNullable<Awaited<ReturnType<typeof getAdminDb>>>,
  collection: string,
  pipeline: Record<string, unknown>[]
): Promise<T[]> {
  try {
    return (await db.collection(collection).aggregate(pipeline).toArray()) as T[];
  } catch {
    return [];
  }
}

const MONTH_FORMAT = { $dateToString: { format: "%Y-%m", date: "$createdAt" } };

async function readOverviewFromDatabase(): Promise<Omit<AdminOverviewData, "error"> | null> {
  const db = await getAdminDb();
  if (!db) {
    return null;
  }

  const users = db.collection("users");
  const products = db.collection("products");

  const buyerFilter = { $or: [{ role: "buyer" }, { role: { $exists: false } }, { role: null }] };

  const [totalUsers, totalSellers, totalBuyers, totalProducts, pendingProducts, totalOrders] =
    await Promise.all([
      users.countDocuments({}).catch(() => 0),
      users.countDocuments({ role: "seller" }).catch(() => 0),
      users.countDocuments(buyerFilter).catch(() => 0),
      products.countDocuments({}).catch(() => 0),
      products.countDocuments({ status: "pending" }).catch(() => 0),
      db.collection("orders").countDocuments({}).catch(() => 0),
    ]);

  const revenueResult = await aggregateSafe<{ _id: null; total: number }>(db, "payments", [
    { $match: { status: { $nin: ["failed", "canceled", "cancelled", "refunded"] } } },
    { $group: { _id: null, total: { $sum: { $ifNull: ["$amount", 0] } } } },
  ]);
  const verifiedRevenue = revenueResult[0]?.total ?? 0;

  const [orderMonths, paymentMonths, registrationMonths, categoryRows, roleRows] = await Promise.all([
    aggregateSafe<{ _id: string; count: number }>(db, "orders", [
      { $match: { createdAt: { $type: "date" } } },
      { $group: { _id: MONTH_FORMAT, count: { $sum: 1 } } },
    ]),
    aggregateSafe<{ _id: string; total: number }>(db, "payments", [
      { $match: { createdAt: { $type: "date" }, status: { $nin: ["failed", "canceled", "cancelled", "refunded"] } } },
      { $group: { _id: MONTH_FORMAT, total: { $sum: { $ifNull: ["$amount", 0] } } } },
    ]),
    aggregateSafe<{ _id: string; count: number }>(db, "users", [
      { $match: { createdAt: { $type: "date" } } },
      { $group: { _id: MONTH_FORMAT, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    aggregateSafe<{ _id: string; count: number }>(db, "products", [
      { $group: { _id: { $ifNull: ["$category", "Uncategorized"] }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    aggregateSafe<{ _id: string; count: number }>(db, "users", [
      { $group: { _id: { $ifNull: ["$role", "buyer"] }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
  ]);

  const salesByMonth = new Map(orderMonths.map((row) => [row._id, row.count]));
  const revenueByMonth = new Map(paymentMonths.map((row) => [row._id, row.total]));
  const monthKeys = [...new Set([...salesByMonth.keys(), ...revenueByMonth.keys()])].sort();

  return {
    totalUsers,
    totalSellers,
    totalBuyers,
    totalProducts,
    pendingProducts,
    totalOrders,
    verifiedRevenue,
    monthly: monthKeys.map((month) => ({
      month,
      sales: salesByMonth.get(month) ?? 0,
      revenue: revenueByMonth.get(month) ?? 0,
    })),
    registrations: registrationMonths.map((row) => ({ month: row._id, count: row.count })),
    categories: categoryRows.map((row) => ({ category: row._id || "Uncategorized", count: row.count })),
    roleBreakdown: toRolePoints(roleRows.map((row) => ({ role: String(row._id ?? "buyer"), count: row.count }))),
  };
}

function parseMonthly(payload: Record<string, unknown>): AdminMonthlyPoint[] {
  const rows = extractList(payload, ["monthly", "monthlySales", "salesByMonth", "series"]);
  const points = new Map<string, AdminMonthlyPoint>();
  for (const row of rows) {
    if (!isRecord(row)) {
      continue;
    }
    const month = typeof row.month === "string" ? row.month : typeof row.label === "string" ? row.label : typeof row._id === "string" ? row._id : null;
    if (!month) {
      continue;
    }
    const existing = points.get(month) ?? { month, sales: 0, revenue: 0 };
    existing.sales += numberFrom(row, ["sales", "count", "orders", "totalSales"]) ?? 0;
    existing.revenue += numberFrom(row, ["revenue", "total", "amount", "totalRevenue"]) ?? 0;
    points.set(month, existing);
  }

  for (const [key, field] of [
    ["monthlyRevenue", "revenue"],
    ["revenueByMonth", "revenue"],
  ] as const) {
    for (const row of extractList(payload, [key])) {
      if (!isRecord(row)) {
        continue;
      }
      const month = typeof row.month === "string" ? row.month : typeof row.label === "string" ? row.label : null;
      if (!month) {
        continue;
      }
      const existing = points.get(month) ?? { month, sales: 0, revenue: 0 };
      existing[field] += numberFrom(row, ["revenue", "total", "amount", "value"]) ?? 0;
      points.set(month, existing);
    }
  }

  return [...points.values()].sort((a, b) => a.month.localeCompare(b.month));
}

function parseCounts(payload: Record<string, unknown>, keys: string[]): AdminCountPoint[] {
  return extractList(payload, keys)
    .map((row) => {
      if (!isRecord(row)) {
        return null;
      }
      const month = typeof row.month === "string" ? row.month : typeof row.label === "string" ? row.label : typeof row._id === "string" ? row._id : null;
      const count = numberFrom(row, ["count", "total", "value", "registrations"]);
      return month && count !== null ? { month, count } : null;
    })
    .filter((row): row is AdminCountPoint => row !== null);
}

function parseCategories(payload: Record<string, unknown>): AdminCategoryPoint[] {
  return extractList(payload, ["categories", "categoryDistribution", "productsByCategory"])
    .map((row) => {
      if (!isRecord(row)) {
        return null;
      }
      const category =
        typeof row.category === "string" ? row.category : typeof row._id === "string" ? row._id : typeof row.label === "string" ? row.label : null;
      const count = numberFrom(row, ["count", "total", "value", "products"]);
      return category && count !== null ? { category, count } : null;
    })
    .filter((row): row is AdminCategoryPoint => row !== null);
}

function parseRoleBreakdown(payload: Record<string, unknown>): AdminRolePoint[] {
  const rows: Array<{ role: string; count: number | null }> = [];
  for (const key of ["roleBreakdown", "userRoles", "usersByRole", "roleCounts", "roles"]) {
    const value = payload[key];
    if (Array.isArray(value)) {
      for (const row of value) {
        if (!isRecord(row)) {
          continue;
        }
        const role =
          typeof row.role === "string"
            ? row.role
            : typeof row._id === "string"
              ? row._id
              : typeof row.label === "string"
                ? row.label
                : typeof row.name === "string"
                  ? row.name
                  : null;
        if (role) {
          rows.push({ role, count: numberFrom(row, ["count", "total", "value", "users"]) });
        }
      }
    } else if (isRecord(value)) {
      for (const [role, raw] of Object.entries(value)) {
        rows.push({ role, count: toNumberValue(raw) });
      }
    }
  }
  return toRolePoints(rows);
}

export async function getAdminOverview(): Promise<AdminOverviewData> {
  let summary: Record<string, unknown> | null = null;
  try {
    const response = await fetchAdminApi("/api/v1/admin/dashboard/summary");
    if (response.ok) {
      const payload: unknown = await response.json();
      summary = isRecord(payload) && isRecord(payload.summary) ? payload.summary : isRecord(payload) ? payload : null;
    }
  } catch {
    summary = null;
  }

  let charts: Record<string, unknown> | null = null;
  try {
    const response = await fetchAdminApi("/api/v1/admin/dashboard/charts");
    if (response.ok) {
      const payload: unknown = await response.json();
      charts = isRecord(payload) ? payload : null;
    }
  } catch {
    charts = null;
  }

  const database = await readOverviewFromDatabase();

  const apiRoles = summary ? parseRoleBreakdown(summary) : [];
  const chartRoles = charts ? parseRoleBreakdown(charts) : [];

  const merged = {
    totalUsers: numberFrom(summary, ["totalUsers", "users"]) ?? database?.totalUsers ?? null,
    totalSellers: numberFrom(summary, ["totalSellers", "sellers"]) ?? database?.totalSellers ?? null,
    totalBuyers: numberFrom(summary, ["totalBuyers", "buyers"]) ?? database?.totalBuyers ?? null,
    totalProducts: numberFrom(summary, ["totalProducts", "products"]) ?? database?.totalProducts ?? null,
    pendingProducts:
      numberFrom(summary, ["pendingProducts", "pendingApprovals", "pending"]) ?? database?.pendingProducts ?? null,
    totalOrders: numberFrom(summary, ["totalOrders", "orders"]) ?? database?.totalOrders ?? null,
    verifiedRevenue:
      numberFrom(summary, ["verifiedRevenue", "totalRevenue", "revenue", "grossRevenue"]) ??
      database?.verifiedRevenue ??
      null,
    monthly: charts ? parseMonthly(charts) : [],
    registrations: charts ? parseCounts(charts, ["registrations", "userRegistrations", "registrationStats"]) : [],
    categories: charts ? parseCategories(charts) : [],
    roleBreakdown: apiRoles.length > 0 ? apiRoles : chartRoles.length > 0 ? chartRoles : database?.roleBreakdown ?? [],
  };

  if (merged.monthly.length === 0 && database) {
    merged.monthly = database.monthly;
  }
  if (merged.registrations.length === 0 && database) {
    merged.registrations = database.registrations;
  }
  if (merged.categories.length === 0 && database) {
    merged.categories = database.categories;
  }

  const hasAnything =
    summary !== null ||
    charts !== null ||
    (database !== null && ((database.totalUsers ?? 0) > 0 || (database.totalProducts ?? 0) > 0));

  return {
    ...merged,
    error: hasAnything ? null : "Unable to load platform metrics right now.",
  };
}
