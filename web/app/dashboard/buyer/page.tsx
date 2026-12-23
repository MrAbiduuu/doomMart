import Link from "next/link";

import { MonthlySpendBarChart } from "@/components/dashboard/buyer/overview-charts";
import { StatCard } from "@/components/dashboard/seller/stat-card";
import { getServerSession } from "@/lib/auth-session";
import { getBuyerOverview } from "@/lib/buyer/dashboard";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export default async function BuyerOverviewPage() {
  const session = await getServerSession();
  const overview = await getBuyerOverview({
    id: session?.user.id ?? "",
    email: session?.user.email ?? null,
  });

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">DoomMart buyer dashboard</p>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Buyer Overview</h2>
        <p className="text-sm text-muted-foreground">
          Your purchases, spending, downloads, and reviews at a glance.
        </p>
      </header>

      {overview.error ? (
        <div className="rounded-2xl border border-destructive/25 bg-destructive/5 px-6 py-8">
          <h3 className="text-xl font-semibold text-foreground">Overview couldn&apos;t be loaded</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{overview.error}</p>
          <Link
            href="/dashboard/buyer"
            className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Retry
          </Link>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Purchases" value={overview.totalPurchases} hint="Paid orders" />
        <StatCard label="Total Spent" value={money.format(overview.totalSpent)} hint="Across all purchases" />
        <StatCard label="Downloadable Assets" value={overview.downloadableAssets} hint="Products you own" />
        <StatCard label="Total Reviews" value={overview.totalReviews} hint="Reviews you've written" />
      </div>

      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-lg font-semibold text-foreground">Recent Purchase History ($)</h3>
          <Link href="/dashboard/buyer/purchases" className="text-xs font-medium text-primary underline-offset-4 hover:underline">
            View purchases
          </Link>
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">How much you spent each month over the last 6 months</p>
        <div className="mt-4">
          <MonthlySpendBarChart data={overview.monthlySpend} />
        </div>
        {overview.totalPurchases === 0 ? (
          <div className="mt-4 text-center">
            <Link
              href="/explore"
              className="inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Browse products
            </Link>
          </div>
        ) : null}
      </section>
    </div>
  );
}
