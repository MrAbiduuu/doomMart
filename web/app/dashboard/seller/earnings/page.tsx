import Link from "next/link";

import { MonthlyEarningsChart } from "@/components/dashboard/seller/monthly-earnings-chart";
import { StatCard } from "@/components/dashboard/seller/stat-card";
import {
  getSaleOrderId,
  getSaleProductName,
  getSalePurchaseDate,
  getSellerEarnings,
  type SellerSale,
} from "@/lib/seller/dashboard";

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

function formatDate(value: string | null | undefined): string {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

function saleRow(sale: SellerSale) {
  return (
    <tr key={getSaleOrderId(sale) ?? `sale-${sale._id ?? ""}`} className="border-t border-border transition-colors hover:bg-muted/40">
      <td className="px-4 py-3 font-mono text-xs text-foreground">{getSaleOrderId(sale) || "—"}</td>
      <td className="px-4 py-3 text-foreground">{getSaleProductName(sale) || "—"}</td>
      <td className="px-4 py-3 text-muted-foreground">{formatDate(getSalePurchaseDate(sale))}</td>
      <td className="px-4 py-3 text-foreground">{formatMoney(sale.grossSale ?? null)}</td>
      <td className="px-4 py-3 text-foreground">{formatMoney(sale.commission ?? null)}</td>
      <td className="px-4 py-3 font-medium text-foreground">{formatMoney(sale.netEarnings ?? null)}</td>
      <td className="px-4 py-3 text-muted-foreground">{sale.currency || "USD"}</td>
      <td className="px-4 py-3 text-muted-foreground">{sale.paymentReference || "—"}</td>
    </tr>
  );
}

export default async function SellerEarningsPage() {
  const { totalGrossSales, platformCommission, estimatedNetEarnings, history, monthly, error } = await getSellerEarnings();

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">DoomMart seller dashboard</p>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Earnings</h2>
        <p className="text-sm text-muted-foreground">
          Estimated earnings from verified successful sales using the 10% platform commission / 90% seller net rule.
        </p>
      </header>

      {error ? (
        <div className="rounded-2xl border border-destructive/25 bg-destructive/5 px-6 py-8">
          <h3 className="text-xl font-semibold text-foreground">Earnings couldn&apos;t be loaded</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{error}</p>
          <Link
            href="/dashboard/seller/earnings"
            className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Retry
          </Link>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard label="Total Gross Sales" value={formatMoney(totalGrossSales)} hint="Sum of verified sales" />
            <StatCard label="Platform Commission" value={formatMoney(platformCommission)} hint="Platform share (10%)" />
            <StatCard
              label="Estimated Net Earnings"
              value={formatMoney(estimatedNetEarnings)}
              hint="Seller share (90%); estimates only"
            />
          </div>

          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="text-lg font-semibold text-foreground">Monthly Earnings</h3>
            <div className="mt-4">
              <MonthlyEarningsChart data={monthly} />
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card">
            <div className="border-b border-border px-6 py-4">
              <h3 className="text-lg font-semibold text-foreground">Earnings History</h3>
              <p className="mt-1 text-sm text-muted-foreground">Per-item breakdown of verified sales.</p>
            </div>
            {history.length === 0 ? (
              <p className="px-6 py-12 text-center text-sm text-muted-foreground">No earnings history yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-secondary/50 text-xs uppercase tracking-wide text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3 font-medium">Order ID</th>
                      <th className="px-4 py-3 font-medium">Product</th>
                      <th className="px-4 py-3 font-medium">Purchase Date</th>
                      <th className="px-4 py-3 font-medium">Gross Sale</th>
                      <th className="px-4 py-3 font-medium">Commission</th>
                      <th className="px-4 py-3 font-medium">Net Earnings</th>
                      <th className="px-4 py-3 font-medium">Currency</th>
                      <th className="px-4 py-3 font-medium">Payment Reference</th>
                    </tr>
                  </thead>
                  <tbody>{history.map(saleRow)}</tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
