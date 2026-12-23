import Link from "next/link";
import { Download, Eye } from "lucide-react";

import { PurchaseStatusBadge } from "@/components/dashboard/buyer/purchase-status-badge";
import { StatCard } from "@/components/dashboard/seller/stat-card";
import { requireServerRole } from "@/lib/auth-session";
import { getBuyerPurchases, type BuyerPurchase } from "@/lib/buyer/purchases";

function formatAmount(amount: number | null, currency: string): string {
  if (amount === null) {
    return "—";
  }
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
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

function PurchaseRow({ purchase }: { purchase: BuyerPurchase }) {
  return (
    <tr className="border-t border-border transition-colors hover:bg-muted/40">
      <td className="px-4 py-3 text-foreground">
        {purchase.productId ? (
          <Link
            href={`/products/${encodeURIComponent(purchase.productId)}`}
            className="font-medium underline-offset-4 hover:underline"
          >
            {purchase.productName}
          </Link>
        ) : (
          purchase.productName
        )}
      </td>
      <td className="px-4 py-3 text-muted-foreground">{formatAmount(purchase.amount, purchase.currency)}</td>
      <td className="px-4 py-3">
        <PurchaseStatusBadge status={purchase.status} />
      </td>
      <td className="px-4 py-3 text-muted-foreground">{formatDate(purchase.date)}</td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <Link
            href={`/dashboard/buyer/purchases/${purchase.id}`}
            aria-label={`View order for ${purchase.productName}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Eye className="size-3.5" aria-hidden="true" />
            View
          </Link>
          {purchase.status === "paid" && purchase.productId ? (
            <a
              href={`/api/downloads/${encodeURIComponent(purchase.productId)}`}
              aria-label={`Download ${purchase.productName}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/20"
            >
              <Download className="size-3.5" aria-hidden="true" />
              Download
            </a>
          ) : null}
        </div>
      </td>
    </tr>
  );
}

export default async function BuyerPurchasesPage() {
  const { session } = await requireServerRole(["buyer"], "/dashboard/buyer/purchases");
  const { purchases, error } = await getBuyerPurchases({
    id: session.user.id,
    email: session.user.email ?? null,
  });

  const paid = purchases.filter((purchase) => purchase.status === "paid");
  const pending = purchases.filter((purchase) => purchase.status === "pending");
  const totalSpent = paid.reduce((sum, purchase) => sum + (purchase.amount ?? 0), 0);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">DoomMart buyer dashboard</p>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">My Purchases</h2>
        <p className="text-sm text-muted-foreground">
          Every payment you made, with its confirmation status. A payment shows as done once Stripe confirms it.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Completed Purchases" value={paid.length} hint="Payments confirmed" />
        <StatCard label="Pending Payments" value={pending.length} hint="Waiting for confirmation" />
        <StatCard
          label="Total Spent"
          value={formatAmount(totalSpent, "USD")}
          hint="Completed payments only"
        />
      </div>

      {pending.length > 0 ? (
        <div role="status" className="rounded-xl border border-border bg-secondary/40 p-4 text-sm leading-6 text-muted-foreground">
          Some payments are still pending. We re-check them with Stripe when you open this page - if you just paid,
          refresh in a moment. If a payment stays pending, open the product again or contact support with the
          reference shown below.
        </div>
      ) : null}

      {error ? (
        <div className="rounded-2xl border border-destructive/25 bg-destructive/5 px-6 py-8">
          <h3 className="text-xl font-semibold text-foreground">Purchases couldn&apos;t be loaded</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{error}</p>
          <Link
            href="/dashboard/buyer/purchases"
            className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Retry
          </Link>
        </div>
      ) : purchases.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center">
          <h3 className="text-lg font-semibold text-foreground">No purchases yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">Products you buy will appear here with their receipt.</p>
          <Link
            href="/explore"
            className="mt-5 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Browse products
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary/50 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Details</th>
                </tr>
              </thead>
              <tbody>
                {purchases.map((purchase) => (
                  <PurchaseRow key={purchase.id} purchase={purchase} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
