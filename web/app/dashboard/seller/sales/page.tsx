import Link from "next/link";

import { StatCard } from "@/components/dashboard/seller/stat-card";
import {
  getSaleOrderId,
  getSaleProductName,
  getSellerProducts,
  getSellerSales,
  type SellerSale,
} from "@/lib/seller/dashboard";

type SellerSalesSearchParams = Promise<Record<string, string | string[] | undefined>>;

const PAGE_LIMIT = 10;

function firstParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function formatMoney(value: number | null | undefined): string {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "—";
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDate(value: string | Date | null | undefined): string {
  if (!value) {
    return "—";
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

function pageHref(current: { dateFrom?: string; dateTo?: string; productId?: string }, page?: number): string {
  const params = new URLSearchParams();
  if (current.dateFrom) {
    params.set("dateFrom", current.dateFrom);
  }
  if (current.dateTo) {
    params.set("dateTo", current.dateTo);
  }
  if (current.productId) {
    params.set("productId", current.productId);
  }
  if (page && page > 1) {
    params.set("page", String(page));
  }
  const query = params.toString();
  return `/dashboard/seller/sales${query ? `?${query}` : ""}`;
}

function saleRow(sale: SellerSale) {
  return (
    <tr key={getSaleOrderId(sale) ?? `sale-${sale._id ?? ""}`} className="border-t border-border transition-colors hover:bg-muted/40">
      <td className="px-4 py-3 font-mono text-xs text-foreground">{getSaleOrderId(sale) || "—"}</td>
      <td className="px-4 py-3 text-foreground">{getSaleProductName(sale) || "—"}</td>
      <td className="px-4 py-3 text-muted-foreground">{formatDate(sale.purchaseDate)}</td>
      <td className="px-4 py-3 text-foreground">{typeof sale.quantity === "number" ? sale.quantity : "—"}</td>
      <td className="px-4 py-3 text-foreground">{formatMoney(sale.grossSale ?? null)}</td>
      <td className="px-4 py-3 text-foreground">{formatMoney(sale.commission ?? null)}</td>
      <td className="px-4 py-3 font-medium text-foreground">{formatMoney(sale.netEarnings ?? null)}</td>
    </tr>
  );
}

export default async function SellerSalesPage({ searchParams }: { searchParams: SellerSalesSearchParams }) {
  const params = await searchParams;
  const dateFrom = firstParam(params.dateFrom);
  const dateTo = firstParam(params.dateTo);
  const productId = firstParam(params.productId);
  const page = Number.parseInt(firstParam(params.page), 10) || 1;
  const limit = Number.parseInt(firstParam(params.limit), 10) || PAGE_LIMIT;

  const [{ sales, total, error }, productsResult] = await Promise.all([
    getSellerSales({ dateFrom, dateTo, productId, page, limit }),
    getSellerProducts({ limit: 100 }),
  ]);

  const productOptions = productsResult.products;

  const totalGross = sales.reduce((sum, sale) => sum + (typeof sale.grossSale === "number" ? sale.grossSale : 0), 0);
  const totalCommission = sales.reduce((sum, sale) => sum + (typeof sale.commission === "number" ? sale.commission : 0), 0);
  const totalNet = sales.reduce((sum, sale) => sum + (typeof sale.netEarnings === "number" ? sale.netEarnings : 0), 0);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">DoomMart seller dashboard</p>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Sales</h2>
        <p className="text-sm text-muted-foreground">
          Verified paid transactions only. Commission is 10% and net earnings are 90% of each gross sale.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Sales" value={total} hint="Matching the current filters" />
        <StatCard label="Gross Sale" value={formatMoney(totalGross)} hint="Sum of verified sales" />
        <StatCard label="Commission" value={formatMoney(totalCommission)} hint="Platform share (10%)" />
        <StatCard label="Net Earnings" value={formatMoney(totalNet)} hint="Seller share (90%)" />
      </div>

      <form method="get" className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-end">
        <label className="flex-1">
          <span className="block text-sm font-medium text-foreground">Product</span>
          <select
            name="productId"
            defaultValue={productId}
            className="mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">All Products</option>
            {productOptions.map((product) => (
              <option key={product._id} value={product._id}>
                {product.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="block text-sm font-medium text-foreground">From</span>
          <input
            name="dateFrom"
            type="date"
            defaultValue={dateFrom}
            className="mt-1.5 h-11 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
        <label>
          <span className="block text-sm font-medium text-foreground">To</span>
          <input
            name="dateTo"
            type="date"
            defaultValue={dateTo}
            className="mt-1.5 h-11 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
        <button
          type="submit"
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Apply Filters
        </button>
        <Link
          href="/dashboard/seller/sales"
          className="rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          Reset
        </Link>
      </form>

      {error ? (
        <div className="rounded-2xl border border-destructive/25 bg-destructive/5 px-6 py-8">
          <h3 className="text-xl font-semibold text-foreground">Sales couldn&apos;t be loaded</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{error}</p>
          <Link
            href="/dashboard/seller/sales"
            className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Retry
          </Link>
        </div>
      ) : sales.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center">
          <h3 className="text-lg font-semibold text-foreground">No sales found</h3>
          <p className="mt-1 text-sm text-muted-foreground">No verified paid transactions match the current filters.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary/50 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Order ID</th>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Purchase Date</th>
                  <th className="px-4 py-3 font-medium">Quantity</th>
                  <th className="px-4 py-3 font-medium">Gross Sale</th>
                  <th className="px-4 py-3 font-medium">Commission</th>
                  <th className="px-4 py-3 font-medium">Net Earnings</th>
                </tr>
              </thead>
              <tbody>{sales.map(saleRow)}</tbody>
            </table>
          </div>
        </div>
      )}

      {total > 0 && totalPages > 1 ? (
        <div className="flex items-center justify-between">
          <Link
            href={pageHref({ dateFrom, dateTo, productId }, page - 1)}
            className={`rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted ${page <= 1 ? "pointer-events-none opacity-50" : ""}`}
          >
            Previous
          </Link>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Link
            href={pageHref({ dateFrom, dateTo, productId }, page + 1)}
            className={`rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted ${page >= totalPages ? "pointer-events-none opacity-50" : ""}`}
          >
            Next
          </Link>
        </div>
      ) : null}
    </div>
  );
}
