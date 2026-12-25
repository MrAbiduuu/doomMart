import Link from "next/link";

import { AdminStatusBadge } from "@/components/dashboard/admin/admin-status-badge";
import { StatCard } from "@/components/dashboard/seller/stat-card";
import { getAdminPayments, type AdminPayment } from "@/lib/admin/commerce";

type AdminPaymentsSearchParams = Promise<Record<string, string | string[] | undefined>>;

const PAGE_LIMIT = 10;

function firstParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function formatAmount(amount: number | null, currency: string): string {
  if (amount === null) {
    return "—";
  }
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency.toUpperCase()}`;
  }
}

function formatDate(value: string | null): string {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium text-foreground">{value || "—"}</dd>
    </div>
  );
}

function PaymentDetails({ payment }: { payment: AdminPayment }) {
  return (
    <details className="group">
      <summary className="inline-flex cursor-pointer list-none items-center gap-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted [&::-webkit-details-marker]:hidden">
        View details
        <span className="text-muted-foreground transition-transform group-open:rotate-90" aria-hidden="true">
          ›
        </span>
      </summary>
      <div className="mt-2 w-72 rounded-xl border border-border bg-background p-3 text-xs shadow-sm">
        <dl className="space-y-1.5">
          <DetailRow label="Product" value={payment.productName} />
          <DetailRow label="Seller" value={payment.sellerName} />
          <DetailRow label="Buyer" value={payment.buyerName} />
          <DetailRow label="Buyer email" value={payment.buyerEmail} />
          <DetailRow label="Purchase date" value={formatDate(payment.createdAt)} />
          <DetailRow label="Purchase price" value={formatAmount(payment.amount, payment.currency)} />
          <DetailRow label="Status" value={payment.status} />
          <DetailRow label="Order ID" value={payment.orderId} />
          <DetailRow label="Transaction ID" value={payment.transactionId} />
          <DetailRow label="Gateway" value={payment.gateway} />
        </dl>
        {payment.items.length > 1 ? (
          <div className="mt-3 border-t border-border pt-2">
            <p className="font-semibold text-foreground">Items</p>
            <ul className="mt-1 space-y-1">
              {payment.items.map((item, index) => (
                <li key={`${item.productId ?? "item"}-${index}`} className="flex justify-between gap-2 text-muted-foreground">
                  <span className="truncate">{item.productName}</span>
                  <span className="shrink-0">
                    {item.amount !== null ? formatAmount(item.amount, payment.currency) : "—"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </details>
  );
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
  return `/dashboard/admin/payments${query ? `?${query}` : ""}`;
}

function PaymentRow({ payment }: { payment: AdminPayment }) {
  return (
    <tr className="border-t border-border transition-colors hover:bg-muted/40">
      <td className="px-4 py-3 font-mono text-xs text-foreground">{payment.transactionId}</td>
      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{payment.orderId || "—"}</td>
      <td className="px-4 py-3 text-muted-foreground">{payment.buyerEmail || "—"}</td>
      <td className="px-4 py-3 text-foreground capitalize">{payment.gateway}</td>
      <td className="px-4 py-3 text-foreground">{formatAmount(payment.amount, payment.currency)}</td>
      <td className="px-4 py-3">
        <AdminStatusBadge status={payment.status} />
      </td>
      <td className="px-4 py-3 text-muted-foreground">{formatDate(payment.createdAt)}</td>
      <td className="px-4 py-3 align-top">
        <PaymentDetails payment={payment} />
      </td>
    </tr>
  );
}

export default async function AdminPaymentsPage({ searchParams }: { searchParams: AdminPaymentsSearchParams }) {
  const params = await searchParams;
  const search = firstParam(params.q).trim();
  const status = firstParam(params.status);
  const page = Number.parseInt(firstParam(params.page), 10) || 1;
  const limit = Number.parseInt(firstParam(params.limit), 10) || PAGE_LIMIT;

  const { payments, total, verifiedAmount, error } = await getAdminPayments({ search, status, page, limit });
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">DoomMart admin dashboard</p>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Payments</h2>
        <p className="text-sm text-muted-foreground">
          Payment audit records. Read-only; only safe Stripe metadata is shown, never credentials or card data.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Payment Records" value={total} hint="Matching the current filters" />
        <StatCard
          label="Verified Amount"
          value={
            verifiedAmount === null
              ? "—"
              : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(verifiedAmount)
          }
          hint="Excludes failed, cancelled, and refunded"
        />
      </div>

      <form method="get" className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-end">
        <label className="flex-1">
          <span className="block text-sm font-medium text-foreground">Search</span>
          <input
            name="q"
            defaultValue={search}
            placeholder="Transaction ID, session ID, or order ID"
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
        <Link href="/dashboard/admin/payments" className="rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted">
          Reset
        </Link>
      </form>

      {error ? (
        <div className="rounded-2xl border border-destructive/25 bg-destructive/5 px-6 py-8">
          <h3 className="text-xl font-semibold text-foreground">Payments couldn&apos;t be loaded</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{error}</p>
          <Link href="/dashboard/admin/payments" className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
            Retry
          </Link>
        </div>
      ) : payments.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center">
          <h3 className="text-lg font-semibold text-foreground">No payments found</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {search || status ? "Try adjusting your search or filters." : "No payment records yet."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary/50 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Transaction ID</th>
                  <th className="px-4 py-3 font-medium">Order ID</th>
                  <th className="px-4 py-3 font-medium">Buyer</th>
                  <th className="px-4 py-3 font-medium">Gateway</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Details</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <PaymentRow key={payment.id} payment={payment} />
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
