import Link from "next/link";

import { AdminBarChart, AdminCategoryPieChart } from "@/components/dashboard/admin/overview-charts";
import { StatCard } from "@/components/dashboard/seller/stat-card";
import { getAdminOverview } from "@/lib/admin/overview";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

function formatCount(value: number | null): string {
  return value === null ? "—" : String(value);
}

function formatMoney(value: number | null): string {
  return value === null ? "—" : money.format(value);
}

function formatRole(role: string): string {
  const text = role.replace(/[_-]+/g, " ");
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}s`;
}

export default async function AdminOverviewPage() {
  const overview = await getAdminOverview();
  const roleTotal = overview.roleBreakdown.reduce((sum, entry) => sum + entry.count, 0);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">DoomMart admin dashboard</p>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Platform Overview</h2>
        <p className="text-sm text-muted-foreground">Users, products, orders, and verified revenue across DoomMart.</p>
      </header>

      {overview.error ? (
        <div className="rounded-2xl border border-destructive/25 bg-destructive/5 px-6 py-8">
          <h3 className="text-xl font-semibold text-foreground">Metrics couldn&apos;t be loaded</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{overview.error}</p>
          <Link
            href="/dashboard/admin"
            className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Retry
          </Link>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Users" value={formatCount(overview.totalUsers)} hint="All registered accounts" />
        <StatCard label="Total Products" value={formatCount(overview.totalProducts)} hint="All listings" />
        <StatCard label="Pending Approvals" value={formatCount(overview.pendingProducts)} hint="Products awaiting review" />
        <StatCard label="Total Orders" value={formatCount(overview.totalOrders)} hint="All orders" />
        <StatCard
          label="Verified Gross Revenue"
          value={formatMoney(overview.verifiedRevenue)}
          hint="Verified payments only"
        />
        <StatCard
          label="Avg. Revenue / Order"
          value={
            overview.verifiedRevenue !== null && overview.totalOrders
              ? money.format(overview.verifiedRevenue / overview.totalOrders)
              : "—"
          }
          hint="Verified revenue ÷ orders"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-6">
          <h3 className="text-lg font-semibold text-foreground">User Role Breakdown</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">Registered accounts by role</p>
          {overview.roleBreakdown.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">No user role data yet.</p>
          ) : (
            <ul className="mt-4 space-y-4">
              {overview.roleBreakdown.map((entry) => {
                const share = roleTotal > 0 ? Math.round((entry.count / roleTotal) * 100) : 0;
                return (
                  <li key={entry.role}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-sm font-medium text-foreground">{formatRole(entry.role)}</span>
                      <span className="text-xs text-muted-foreground">
                        {entry.count} {entry.count === 1 ? "account" : "accounts"} · {share}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-secondary">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${share}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-card p-6">
          <h3 className="text-lg font-semibold text-foreground">Monthly Sales</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">Orders per month</p>
          <div className="mt-4">
            <AdminBarChart
              data={overview.monthly.map((point) => ({ label: point.month, value: point.sales }))}
              color="var(--chart-1)"
              emptyMessage="No order activity yet."
            />
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-6">
          <h3 className="text-lg font-semibold text-foreground">Monthly Revenue</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">Verified payments per month</p>
          <div className="mt-4">
            <AdminBarChart
              data={overview.monthly.map((point) => ({ label: point.month, value: point.revenue }))}
              color="var(--chart-2)"
              valueFormat="compact-money"
              emptyMessage="No verified payments yet."
            />
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-6">
          <h3 className="text-lg font-semibold text-foreground">User Registrations</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">New accounts per month</p>
          <div className="mt-4">
            <AdminBarChart
              data={overview.registrations.map((point) => ({ label: point.month, value: point.count }))}
              color="var(--chart-3)"
              emptyMessage="No registration data yet."
            />
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-6">
          <h3 className="text-lg font-semibold text-foreground">Product Categories</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">Approved and pending listings by category</p>
          <div className="mt-4">
            <AdminCategoryPieChart data={overview.categories} />
          </div>
        </section>
      </div>
    </div>
  );
}
