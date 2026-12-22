import Link from "next/link";

import { MonthlyEarningsBarChart, MonthlySalesCountBarChart } from "@/components/dashboard/seller/overview-charts";
import { StatCard } from "@/components/dashboard/seller/stat-card";
import { getSellerOverview } from "@/lib/seller/dashboard";

function formatMoney(value: number | null): string {
  if (value === null) {
    return "—";
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatCount(value: number | null): string {
  return value === null ? "—" : String(value);
}

export default async function SellerOverviewPage() {
  const { totalProducts, approvedProducts, totalSales, netEarnings, monthly, bestSellers, error } =
    await getSellerOverview();

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">DoomMart seller dashboard</p>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Seller Overview</h2>
        <p className="text-sm text-muted-foreground">
          Your products, sales, and estimated earnings at a glance.
        </p>
      </header>

      {error ? (
        <div className="rounded-2xl border border-destructive/25 bg-destructive/5 px-6 py-8">
          <h3 className="text-xl font-semibold text-foreground">Overview couldn&apos;t be loaded</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{error}</p>
          <Link
            href="/dashboard/seller"
            className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Retry
          </Link>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Products" value={formatCount(totalProducts)} hint="All product statuses" />
        <StatCard label="Approved" value={formatCount(approvedProducts)} hint="Live in the marketplace" />
        <StatCard label="Total Sales" value={formatCount(totalSales)} hint="Verified paid items" />
        <StatCard
          label="Net Earnings (90%)"
          value={formatMoney(netEarnings)}
          hint="Estimated from verified sales"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-6">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-lg font-semibold text-foreground">Monthly Earnings ($)</h3>
            <span className="text-xs text-muted-foreground">90% seller net</span>
          </div>
          <div className="mt-4">
            <MonthlyEarningsBarChart data={monthly} />
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-6">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-lg font-semibold text-foreground">Monthly Sales Count</h3>
            <span className="text-xs text-muted-foreground">Items sold</span>
          </div>
          <div className="mt-4">
            <MonthlySalesCountBarChart data={monthly} />
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-border bg-card">
        <div className="flex items-baseline justify-between gap-3 border-b border-border px-6 py-4">
          <h3 className="text-lg font-semibold text-foreground">Best-Selling Products</h3>
          <Link href="/dashboard/seller/products" className="text-xs font-medium text-primary underline-offset-4 hover:underline">
            Manage products
          </Link>
        </div>
        {bestSellers.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm text-muted-foreground">No sales data yet.</p>
            <Link
              href="/dashboard/seller/products/new"
              className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Add Product
            </Link>
          </div>
        ) : (
          <ol className="divide-y divide-border">
            {bestSellers.map((product, index) => (
              <li key={`${product.id ?? product.name}-${index}`} className="flex items-center gap-4 px-6 py-4">
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-secondary text-xs font-semibold text-primary">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  {product.id ? (
                    <Link
                      href={`/products/${encodeURIComponent(product.id)}`}
                      className="truncate font-medium text-foreground transition-colors hover:text-primary"
                    >
                      {product.name}
                    </Link>
                  ) : (
                    <p className="truncate font-medium text-foreground">{product.name}</p>
                  )}
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {product.salesCount} sold{product.price !== null ? ` · ${formatMoney(product.price)}` : ""}
                  </p>
                </div>
                <span className="shrink-0 rounded-full border border-border bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">
                  {product.salesCount} sales
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
