import Link from "next/link";

import { ProductModerationActions } from "@/components/dashboard/admin/product-moderation-actions";
import { StatCard } from "@/components/dashboard/seller/stat-card";
import { StatusBadge } from "@/components/dashboard/seller/status-badge";
import { getAdminProducts, type AdminProduct } from "@/lib/admin/products";

type AdminProductsSearchParams = Promise<Record<string, string | string[] | undefined>>;

const PAGE_LIMIT = 10;

function firstParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function formatPrice(value: number | null): string {
  if (value === null) {
    return "—";
  }
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(value);
}

function formatDate(value: string | null): string {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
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
  return `/dashboard/admin/products${query ? `?${query}` : ""}`;
}

function ProductRow({ product }: { product: AdminProduct }) {
  return (
    <tr className="border-t border-border align-top transition-colors hover:bg-muted/40">
      <td className="px-4 py-3">
        <Link href={`/products/${encodeURIComponent(product.id)}`} className="font-medium text-foreground transition-colors hover:text-primary">
          {product.name}
        </Link>
        {product.rejectionReason ? (
          <p className="mt-1 text-xs text-destructive">Reason: {product.rejectionReason}</p>
        ) : null}
      </td>
      <td className="px-4 py-3 text-muted-foreground">{product.sellerName || "—"}</td>
      <td className="px-4 py-3 text-muted-foreground">{product.category || "—"}</td>
      <td className="px-4 py-3 text-foreground">{formatPrice(product.price)}</td>
      <td className="px-4 py-3">
        <StatusBadge status={product.status} />
      </td>
      <td className="px-4 py-3 text-muted-foreground">{formatDate(product.createdAt)}</td>
      <td className="px-4 py-3">
        <ProductModerationActions productId={product.id} />
      </td>
    </tr>
  );
}

export default async function AdminProductsPage({ searchParams }: { searchParams: AdminProductsSearchParams }) {
  const params = await searchParams;
  const search = firstParam(params.q).trim();
  const status = firstParam(params.status);
  const page = Number.parseInt(firstParam(params.page), 10) || 1;
  const limit = Number.parseInt(firstParam(params.limit), 10) || PAGE_LIMIT;

  const { products, total, counts, error } = await getAdminProducts({ search, status, page, limit });

  const statusLinks = [
    { value: "", label: "All" },
    { value: "pending", label: "Pending" },
    { value: "approved", label: "Approved" },
    { value: "rejected", label: "Rejected" },
    { value: "archived", label: "Archived" },
  ];
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">DoomMart admin dashboard</p>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Products</h2>
        <p className="text-sm text-muted-foreground">Moderate every listing on the marketplace: approve, reject, archive, or delete.</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Products" value={counts ? counts.total : total} hint="All listings" />
        <StatCard label="Approved" value={counts ? counts.approved : "—"} hint="Live in the marketplace" />
        <StatCard label="Pending" value={counts ? counts.pending : "—"} hint="Awaiting review" />
        <StatCard label="Rejected" value={counts ? counts.rejected : "—"} hint="Not available" />
      </div>

      <form method="get" className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-end">
        <label className="flex-1">
          <span className="block text-sm font-medium text-foreground">Search</span>
          <input
            name="q"
            defaultValue={search}
            placeholder="Search by product name, seller, or category"
            className="mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
        <button type="submit" className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
          Search
        </button>
        <Link href="/dashboard/admin/products" className="rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted">
          Reset
        </Link>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-foreground">Status:</span>
        {statusLinks.map((link) => (
          <Link
            key={link.value || "all"}
            href={pageHref({ q: search, status: link.value }, 1)}
            className={
              status === link.value
                ? "rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
                : "rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            }
          >
            {link.label}
          </Link>
        ))}
      </div>

      {error ? (
        <div className="rounded-2xl border border-destructive/25 bg-destructive/5 px-6 py-8">
          <h3 className="text-xl font-semibold text-foreground">Products couldn&apos;t be loaded</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{error}</p>
          <Link href="/dashboard/admin/products" className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
            Retry
          </Link>
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center">
          <h3 className="text-lg font-semibold text-foreground">No products found</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {search || status ? "Try adjusting your search or filters." : "No product listings yet."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary/50 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Product Name</th>
                  <th className="px-4 py-3 font-medium">Seller</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Submitted</th>
                  <th className="px-4 py-3 font-medium">Moderation</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <ProductRow key={product.id} product={product} />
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
            Page {page} of {totalPages} · {total} products
          </span>
          <Link href={pageHref({ q: search, status }, page + 1)} className={`rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted ${page >= totalPages ? "pointer-events-none opacity-50" : ""}`}>
            Next
          </Link>
        </div>
      ) : null}
    </div>
  );
}
