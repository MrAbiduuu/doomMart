import "server-only";

import { SELLER_API_BASE_URL, fetchSellerApi, getSellerAuthHeaders } from "./api";

export const COMMISSION_RATE = 0.1;
export const NET_EARNINGS_RATE = 0.9;

export interface SellerProduct {
  _id: string;
  name: string;
  category?: string | null;
  fileType?: string | null;
  price?: number | null;
  originalPrice?: number | null;
  rating?: number | null;
  reviewCount?: number | null;
  salesCount?: number | null;
  status?: string | null;
  createdAt?: string | Date | null;
  rejectionReason?: string | null;
  [key: string]: unknown;
}

export interface SellerSale {
  _id?: string;
  orderId?: string | null;
  productId?: string | null;
  productName?: string | null;
  quantity?: number | null;
  grossSale?: number | null;
  commission?: number | null;
  netEarnings?: number | null;
  purchaseDate?: string | Date | null;
  currency?: string | null;
  paymentReference?: string | null;
  [key: string]: unknown;
}

export interface MonthlyEarningsPoint {
  month: string;
  grossSales: number;
  platformCommission: number;
  estimatedNetEarnings: number;
  salesCount: number;
}

export interface SellerEarningsSummary {
  totalGrossSales: number;
  platformCommission: number;
  estimatedNetEarnings: number;
  history: SellerSale[];
}

export interface ProductStatusCounts {
  total: number;
  approved: number;
  pending: number;
  rejected: number;
}

export interface ProductsPageData {
  products: SellerProduct[];
  total: number;
  error: string | null;
}

export interface SalesPageData {
  sales: SellerSale[];
  total: number;
  error: string | null;
}

export interface EarningsData {
  totalGrossSales: number;
  platformCommission: number;
  estimatedNetEarnings: number;
  history: SellerSale[];
  monthly: MonthlyEarningsPoint[];
  error: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

async function fetchJson(path: string, query?: Record<string, string>): Promise<unknown> {
  const response = await fetchSellerApi(path, query);
  if (!response.ok) {
    throw new Error(`The seller service returned status ${response.status}.`);
  }
  return await response.json();
}

function extractList(payload: unknown, keys: string[]): unknown[] {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (isRecord(payload)) {
    for (const key of keys) {
      const value = payload[key];
      if (Array.isArray(value)) {
        return value;
      }
    }
  }
  return [];
}

function extractNumber(container: Record<string, unknown> | null, keys: string[]): number | null {
  if (!container) {
    return null;
  }
  for (const key of keys) {
    const value = container[key];
    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }
  }
  return null;
}

function extractTotal(payload: unknown, keys: string[]): number | null {
  if (!isRecord(payload)) {
    return null;
  }
  return extractNumber(payload, keys);
}

function normalizeProduct(value: unknown): SellerProduct | null {
  if (!isRecord(value)) {
    return null;
  }
  const id = typeof value._id === "string" ? value._id : typeof value.id === "string" ? value.id : null;
  const name = typeof value.name === "string" ? value.name : null;
  if (!id || !name) {
    return null;
  }
  return { ...(value as Record<string, unknown>), _id: id, name };
}

function normalizeSale(value: unknown): SellerSale | null {
  if (!isRecord(value)) {
    return null;
  }
  const id = typeof value._id === "string" ? value._id : typeof value.id === "string" ? value.id : null;
  if (!id) {
    return null;
  }
  const sale = { ...(value as Record<string, unknown>), _id: id } as SellerSale;
  if (typeof sale.productName !== "string" || !sale.productName.trim()) {
    if (isRecord(sale.product) && typeof sale.product.name === "string") {
      sale.productName = sale.product.name;
    }
  }
  if (!sale.orderId && sale._id) {
    sale.orderId = sale._id;
  }
  if (!sale.purchaseDate && typeof sale.createdAt === "string") {
    sale.purchaseDate = sale.createdAt;
  }
  return sale;
}

function resolveSaleGross(sale: SellerSale): number | null {
  const candidates: unknown[] = [
    sale.grossSale,
    sale.total,
    sale.amount,
    sale.saleTotal,
    sale.totalAmount,
    sale.saleAmount,
  ];
  for (const candidate of candidates) {
    if (typeof candidate === "number" && Number.isFinite(candidate)) {
      return candidate;
    }
  }
  return null;
}

/**
 * Finalizes a sale with the auditable breakdown:
 * commission = 10% of the gross sale, net earnings = 90% of the gross sale.
 */
export function finalizeSale(sale: SellerSale): SellerSale {
  const gross = resolveSaleGross(sale);
  if (gross !== null) {
    sale.grossSale = gross;
    sale.commission = roundMoney(gross * COMMISSION_RATE);
    sale.netEarnings = roundMoney(gross * NET_EARNINGS_RATE);
  }
  sale.quantity = toNumber(sale.quantity) ?? 1;
  return sale;
}

export function getSaleOrderId(sale: SellerSale): string | null {
  if (typeof sale.orderId === "string" && sale.orderId.trim()) {
    return sale.orderId.trim();
  }
  return typeof sale._id === "string" ? sale._id : null;
}

export function getSaleProductName(sale: SellerSale): string | null {
  if (typeof sale.productName === "string" && sale.productName.trim()) {
    return sale.productName.trim();
  }
  if (isRecord(sale.product) && typeof sale.product.name === "string") {
    return sale.product.name.trim();
  }
  return null;
}

function toDate(value: unknown): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value === "string" || typeof value === "number") {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  return null;
}

export function getSalePurchaseDate(sale: SellerSale): string | null {
  const raw = sale.purchaseDate ?? sale.createdAt ?? null;
  if (raw === null) {
    return null;
  }
  const date = toDate(raw);
  return date ? date.toISOString() : null;
}

export interface ProductsQueryOptions {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
}

export async function getSellerProducts(options: ProductsQueryOptions = {}): Promise<ProductsPageData> {
  const query: Record<string, string> = {};
  const search = options.search?.trim();
  if (search) {
    query.search = search;
  }
  if (options.status?.trim()) {
    query.status = options.status.trim();
  }
  if (options.page && options.page > 0) {
    query.page = String(options.page);
  }
  if (options.limit && options.limit > 0) {
    query.limit = String(options.limit);
  }

  try {
    const payload = await fetchJson("/api/v1/seller/products", query);
    if (!isRecord(payload)) {
      return { products: [], total: 0, error: "The product service returned an unexpected response." };
    }
    const rawProducts = extractList(payload, ["products", "data", "items"]);
    const total = extractTotal(payload, ["total", "totalCount", "count"]) ?? rawProducts.length;
    const products = rawProducts
      .map(normalizeProduct)
      .filter((product): product is SellerProduct => product !== null);
    return { products, total, error: null };
  } catch {
    // Seller-scoped endpoint unavailable: fall back to the public catalog
    // filtered down to this seller's own products, with the same filters.
    const ownProducts = await getOwnPublicProducts();
    if (ownProducts === null) {
      return { products: [], total: 0, error: "Unable to load your products right now." };
    }

    const searchQuery = (options.search?.trim() ?? "").toLocaleLowerCase();
    const filtered = ownProducts.filter((product) => {
      if (options.status?.trim() && (product.status ?? "pending") !== options.status.trim()) {
        return false;
      }
      if (!searchQuery) {
        return true;
      }
      const haystack = [product.name, product.category, product.fileType, ...(Array.isArray(product.tags) ? product.tags : [])]
        .filter((value): value is string => typeof value === "string")
        .join(" ")
        .toLocaleLowerCase();
      return haystack.includes(searchQuery);
    });

    const page = options.page && options.page > 0 ? options.page : 1;
    const limit = options.limit && options.limit > 0 ? options.limit : 10;
    return {
      products: filtered.slice((page - 1) * limit, page * limit),
      total: filtered.length,
      error: null,
    };
  }
}

export async function getSellerProduct(productId: string): Promise<SellerProduct | null> {
  try {
    const payload = await fetchJson(`/api/v1/seller/products/${encodeURIComponent(productId)}`);
    const record = isRecord(payload) && isRecord(payload.product) ? payload.product : payload;
    const product = normalizeProduct(record);
    if (product) {
      return product;
    }
  } catch {
    // Fall through to the public catalog lookup below.
  }

  const ownProducts = await getOwnPublicProducts();
  return ownProducts?.find((product) => product._id === productId) ?? null;
}

export interface SalesQueryOptions {
  dateFrom?: string;
  dateTo?: string;
  productId?: string;
  page?: number;
  limit?: number;
}

export async function getSellerSales(options: SalesQueryOptions = {}): Promise<SalesPageData> {
  const query: Record<string, string> = {};
  if (options.dateFrom?.trim()) {
    query.dateFrom = options.dateFrom.trim();
  }
  if (options.dateTo?.trim()) {
    query.dateTo = options.dateTo.trim();
  }
  if (options.productId?.trim()) {
    query.productId = options.productId.trim();
  }
  if (options.page && options.page > 0) {
    query.page = String(options.page);
  }
  if (options.limit && options.limit > 0) {
    query.limit = String(options.limit);
  }

  try {
    const payload = await fetchJson("/api/v1/seller/sales", query);
    if (!isRecord(payload)) {
      return { sales: [], total: 0, error: "The sales service returned an unexpected response." };
    }
    const rawSales = extractList(payload, ["sales", "data", "items"]);
    const total = extractTotal(payload, ["total", "totalCount", "count"]) ?? rawSales.length;
    const sales = rawSales
      .map(normalizeSale)
      .filter((sale): sale is SellerSale => sale !== null)
      .map(finalizeSale);
    return { sales, total, error: null };
  } catch {
    return { sales: [], total: 0, error: "Unable to load sales right now." };
  }
}

function normalizeMonthlyPoints(values: unknown[]): MonthlyEarningsPoint[] {
  const points: MonthlyEarningsPoint[] = [];
  for (const value of values) {
    if (!isRecord(value)) {
      continue;
    }
    const month = typeof value.month === "string" ? value.month : typeof value.label === "string" ? value.label : null;
    if (!month) {
      continue;
    }
    const gross = extractNumber(value, ["grossSales", "gross", "total", "amount"]) ?? 0;
    const commission = extractNumber(value, ["platformCommission", "commission"]) ?? roundMoney(gross * COMMISSION_RATE);
    const net = extractNumber(value, ["estimatedNetEarnings", "netEarnings", "net"]) ?? roundMoney(gross * NET_EARNINGS_RATE);
    const count = extractNumber(value, ["salesCount", "count", "totalSales"]) ?? 0;
    points.push({
      month,
      grossSales: gross,
      platformCommission: commission,
      estimatedNetEarnings: net,
      salesCount: count,
    });
  }
  return points;
}

function deriveMonthlyFromSales(sales: SellerSale[]): MonthlyEarningsPoint[] {
  const grouped = new Map<string, MonthlyEarningsPoint>();
  for (const sale of sales) {
    const date = toDate(sale.purchaseDate ?? sale.createdAt ?? null);
    if (!date) {
      continue;
    }
    const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
    const gross = resolveSaleGross(sale) ?? 0;
    const existing = grouped.get(key) ?? {
      month: key,
      grossSales: 0,
      platformCommission: 0,
      estimatedNetEarnings: 0,
      salesCount: 0,
    };
    existing.grossSales += gross;
    existing.salesCount += sale.quantity ?? 1;
    grouped.set(key, existing);
  }
  return [...grouped.values()]
    .sort((a, b) => a.month.localeCompare(b.month))
    .map((point) => ({
      ...point,
      platformCommission: roundMoney(point.grossSales * COMMISSION_RATE),
      estimatedNetEarnings: roundMoney(point.grossSales * NET_EARNINGS_RATE),
    }));
}

export async function getSellerEarnings(): Promise<EarningsData> {
  const history: SellerSale[] = [];
  let totalGross: number | null = null;
  let platformCommission: number | null = null;
  let estimatedNet: number | null = null;
  let monthly: MonthlyEarningsPoint[] = [];
  let error: string | null = null;

  try {
    const payload = await fetchJson("/api/v1/seller/earnings", undefined);
    if (!isRecord(payload)) {
      error = "The earnings service returned an unexpected response.";
    } else {
      const root: Record<string, unknown> = isRecord(payload.summary) ? payload.summary : payload;
      const gross = extractNumber(root, ["totalGrossSales", "totalGross", "grossSales", "total"]);
      if (gross !== null) {
        totalGross = gross;
      }
      const rawHistory = extractList(root, ["history", "sales", "data", "items"]);
      for (const item of rawHistory) {
        const sale = normalizeSale(item);
        if (sale) {
          history.push(finalizeSale(sale));
        }
      }
    }
  } catch {
    error = "Unable to load earnings right now.";
  }

  if (totalGross === null) {
    totalGross = history.reduce((sum, sale) => sum + (resolveSaleGross(sale) ?? 0), 0);
  }
  if (totalGross !== null) {
    if (platformCommission === null) {
      platformCommission = roundMoney(totalGross * COMMISSION_RATE);
    }
    if (estimatedNet === null) {
      estimatedNet = roundMoney(totalGross * NET_EARNINGS_RATE);
    }
  }

  try {
    monthly = await getSellerMonthlyEarnings();
  } catch {
    monthly = deriveMonthlyFromSales(history);
  }

  return {
    totalGrossSales: totalGross ?? 0,
    platformCommission: platformCommission ?? 0,
    estimatedNetEarnings: estimatedNet ?? 0,
    history,
    monthly,
    error,
  };
}

async function getSellerMonthlyEarnings(): Promise<MonthlyEarningsPoint[]> {
  const payload = await fetchJson("/api/v1/seller/earnings/monthly", undefined);
  if (Array.isArray(payload)) {
    return normalizeMonthlyPoints(payload);
  }
  if (isRecord(payload)) {
    return normalizeMonthlyPoints(extractList(payload, ["monthly", "data", "items", "series"]));
  }
  return [];
}

export async function getSellerProductStatuses(): Promise<ProductStatusCounts> {
  try {
    const payload = await fetchJson("/api/v1/seller/dashboard/product-status", undefined);
    if (isRecord(payload)) {
      const container: Record<string, unknown> =
        isRecord(payload.statuses) ? payload.statuses : isRecord(payload.status) ? payload.status : payload;
      const total =
        extractNumber(container, ["total", "totalCount", "count"]) ??
        (extractNumber(container, ["approved"]) ?? 0) +
          (extractNumber(container, ["pending"]) ?? 0) +
          (extractNumber(container, ["rejected"]) ?? 0);
      return {
        total,
        approved: extractNumber(container, ["approved", "approvedCount"]) ?? 0,
        pending: extractNumber(container, ["pending", "pendingCount"]) ?? 0,
        rejected: extractNumber(container, ["rejected", "rejectedCount"]) ?? 0,
      };
    }
  } catch {
    // Fall back to counting the seller's own products below.
  }

  try {
    const { products } = await getSellerProducts({ limit: 500 });
    return {
      total: products.length,
      approved: products.filter((product) => (product.status ?? "approved") === "approved").length,
      pending: products.filter((product) => (product.status ?? "approved") === "pending").length,
      rejected: products.filter((product) => (product.status ?? "approved") === "rejected").length,
    };
  } catch {
    return { total: 0, approved: 0, pending: 0, rejected: 0 };
  }
}

/**
 * Fallback when the seller-scoped product endpoint is not deployed yet:
 * read the public catalog and keep only this seller's own records.
 */
async function getOwnPublicProducts(): Promise<SellerProduct[] | null> {
  const headers = await getSellerAuthHeaders();
  const sellerId = headers?.["x-seller-id"];
  if (!sellerId) {
    return null;
  }

  try {
    const response = await fetch(`${SELLER_API_BASE_URL}/api/v1/products`, { cache: "no-store" });
    if (!response.ok) {
      return null;
    }
    const payload: unknown = await response.json();
    return extractList(payload, ["products", "data", "items"])
      .map(normalizeProduct)
      .filter((product): product is SellerProduct => product !== null)
      .filter((product) => {
        const seller = product.seller;
        if (typeof seller === "string") {
          return seller === sellerId;
        }
        if (isRecord(seller)) {
          return seller._id === sellerId;
        }
        return false;
      });
  } catch {
    return null;
  }
}

export interface SellerOverviewData {
  totalProducts: number | null;
  approvedProducts: number | null;
  totalSales: number | null;
  netEarnings: number | null;
  monthly: MonthlyEarningsPoint[];
  bestSellers: Array<{ id: string | null; name: string; salesCount: number; price: number | null }>;
  error: string | null;
}

function bestSellersFromProducts(products: SellerProduct[]): SellerOverviewData["bestSellers"] {
  return products
    .filter((product) => typeof product.salesCount === "number" && product.salesCount > 0)
    .sort((a, b) => (b.salesCount ?? 0) - (a.salesCount ?? 0))
    .slice(0, 5)
    .map((product) => ({
      id: product._id,
      name: product.name,
      salesCount: product.salesCount ?? 0,
      price: typeof product.price === "number" ? product.price : null,
    }));
}

function bestSellersFromSales(sales: SellerSale[]): SellerOverviewData["bestSellers"] {
  const grouped = new Map<string, { id: string | null; name: string; salesCount: number; price: number | null }>();
  for (const sale of sales) {
    const name = getSaleProductName(sale);
    if (!name) {
      continue;
    }
    const existing = grouped.get(name) ?? {
      id: typeof sale.productId === "string" ? sale.productId : null,
      name,
      salesCount: 0,
      price: null,
    };
    existing.salesCount += sale.quantity ?? 1;
    grouped.set(name, existing);
  }
  return [...grouped.values()].sort((a, b) => b.salesCount - a.salesCount).slice(0, 5);
}

export async function getSellerOverview(): Promise<SellerOverviewData> {
  let summary: Record<string, unknown> | null = null;
  try {
    const payload = await fetchJson("/api/v1/seller/dashboard/summary", undefined);
    if (isRecord(payload)) {
      summary = isRecord(payload.summary) ? payload.summary : payload;
    }
  } catch {
    summary = null;
  }

  const productResult = await getSellerProducts({ limit: 200 });
  let products: SellerProduct[] | null = productResult.error ? null : productResult.products;
  if (products === null) {
    products = await getOwnPublicProducts();
  }

  const salesResult = await getSellerSales({ limit: 500 });
  const sales = salesResult.error ? null : salesResult.sales;

  const totalProducts =
    extractNumber(summary, ["totalProducts", "productCount"]) ?? (products ? products.length : null);
  const approvedProducts =
    extractNumber(summary, ["approvedProducts", "approved"]) ??
    (products ? products.filter((product) => (product.status ?? "approved") === "approved").length : null);
  const totalSales =
    extractNumber(summary, ["totalSales", "salesCount"]) ??
    (sales ? sales.reduce((sum, sale) => sum + (sale.quantity ?? 1), 0) : null);

  let netEarnings = extractNumber(summary, ["netEarnings", "estimatedNetEarnings", "totalNetEarnings", "sellerEarnings"]);
  if (netEarnings === null) {
    const gross = extractNumber(summary, ["grossSales", "totalGrossSales", "totalRevenue", "revenue"]);
    if (gross !== null) {
      netEarnings = roundMoney(gross * NET_EARNINGS_RATE);
    } else if (sales) {
      netEarnings = roundMoney(sales.reduce((sum, sale) => sum + (typeof sale.netEarnings === "number" ? sale.netEarnings : 0), 0));
    }
  }

  let monthly: MonthlyEarningsPoint[] = [];
  try {
    monthly = await getSellerMonthlyEarnings();
  } catch {
    monthly = [];
  }
  if (monthly.length === 0 && sales) {
    monthly = deriveMonthlyFromSales(sales);
  }

  let bestSellers = products ? bestSellersFromProducts(products) : [];
  if (bestSellers.length === 0 && sales) {
    bestSellers = bestSellersFromSales(sales);
  }

  const error =
    !summary && !products && !sales ? "Unable to load your seller overview right now. Make sure the API is running." : null;

  return { totalProducts, approvedProducts, totalSales, netEarnings, monthly, bestSellers, error };
}
