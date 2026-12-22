import Link from "next/link";

import { AdminStatusBadge } from "@/components/dashboard/admin/admin-status-badge";
import { getAdminOrders, isPaidStatus, type AdminOrder } from "@/lib/admin/commerce";

type AdminOrdersSearchParams = Promise<Record<string, string | string[] | undefined>>;

const PAGE_LIMIT = 10;

function firstParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

function formatDate(value: string | null): string {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

function pageHref(current: { q?: string; status?: string }, page?: number): string {
  const params = new URLSearchParams();
  if (current.q) {
    params.set("q", current.q);
  }
  if (current.status) {
    params.set("status", current.status);
  }
  if (page && page > 1) {
    params.set("page", String(page));
  }
  const query = params.toString();
  return `/dashboard/admin/orders${query ? `?${query}` : ""}`;
}

function OrderRow({ order }: { order: AdminOrder }) {
  return (
    <tr className="border-t border-border transition-colors hover:bg-muted/40">
      <td className="px-4 py-3 font-mono text-xs text-foreground">{order.id}</td>
      <td className="px-4 py-3">
        <p className="font-medium text-foreground">{order.buyerName || "Unknown buyer"}</p>
        {order.buyerEmail ? <p className="mt-0.5 text-xs text-muted-foreground">{order.buyerEmail}</p> : null}
      </td>
      <td className="px-4 py-3 text-foreground">{order.total !== null ? money.format(order.total) : "—"}</td>
      <td className="px-4 py-3">
        <AdminStatusBadge status={order.paymentStatus} />
      </td>
      <td className="px-4 py-3">
        <AdminStatusBadge status={order.orderStatus} />
      </td>
      <td className="px-4 py-3 text-muted-foreground">{formatDate(order.createdAt)}</td>
    </tr>
  );
}

export default async function AdminOrdersPage({ searchParams }: { searchParams: AdminOrdersSearchParams }) {
  const params = await searchParams;
  const search = firstParam(params.q).trim();
  const status = firstParam(params.status);
  const page = Number.parseInt(firstParam(params.page), 10) || 1;
  const limit = Number.parseInt(firstParam(params.limit), 10) || PAGE_LIMIT;

  const { orders, total, error } = await getAdminOrders({ search, status, page, limit });
  const paidCount = orders.filter((order) => isPaidStatus(order.paymentStatus)).length;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">DoomMart admin dashboard</p>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Orders</h2>
        <p className="text-sm text-muted-foreground">
          Oversight of every order. Payment status comes from verified payment records only and cannot be changed here.
        </p>
      </header>

      <form method="get" className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-end">
        <label className="flex-1">
          <span className="block text-sm font-medium text-foreground">Search</span>
          <input
            name="q"
            defaultValue={search}
            placeholder="Order ID or buyer email"
            className="mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
        <label>
          <span className="block text-sm font-medium text-foreground">Status</span>
          <input
            name="status"
            defaultValue={status}
            placeholder="e.g. paid"
            className="mt-1.5 h-11 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
        <button type="submit" className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
          Filter
        </button>
        <Link href="/dashboard/admin/orders" className="rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted">
          Reset
        </Link>
      </form>

      {error ? (
        <div className="rounded-2xl border border-destructive/25 bg-destructive/5 px-6 py-8">
          <h3 className="text-xl font-semibold text-foreground">Orders couldn&apos;t be loaded</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{error}</p>
          <Link href="/dashboard/admin/orders" className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
            Retry
          </Link>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center">
          <h3 className="text-lg font-semibold text-foreground">No orders found</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {search || status ? "Try adjusting your search or filters." : "No orders have been placed yet."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 text-xs text-muted-foreground">
            <span>
              {total} order{total === 1 ? "" : "s"} · {paidCount} paid on this page
            </span>
            <span>Read-only oversight</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary/50 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Order ID</th>
                  <th className="px-4 py-3 font-medium">Buyer</th>
                  <th className="px-4 py-3 font-medium">Total Amount</th>
                  <th className="px-4 py-3 font-medium">Payment Status</th>
                  <th className="px-4 py-3 font-medium">Order Status</th>
                  <th className="px-4 py-3 font-medium">Order Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <OrderRow key={order.id} order={order} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {total > 0 && totalPages > 1 ? (
        <div className="flex items-center justify-between">
          <Link href={pageHref({ q: search, status }, page - 1)} className={`rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted ${page <= 1 ? "pointer-events-none opacity-50" : ""}`}>
            Previous
          </Link>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Link href={pageHref({ q: search, status }, page + 1)} className={`rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted ${page >= totalPages ? "pointer-events-none opacity-50" : ""}`}>
            Next
          </Link>
        </div>
      ) : null}
    </div>
  );
}
