import Link from "next/link";

import { ProductDeleteButton } from "@/components/dashboard/seller/product-actions";
import { StatCard } from "@/components/dashboard/seller/stat-card";
import {
  getSellerProductStatuses,
  getSellerProducts,
  type SellerProduct,
} from "@/lib/seller/dashboard";

type SellerProductsSearchParams = Promise<Record<string, string | string[] | undefined>>;

const PAGE_LIMIT = 10;

function firstParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function formatPrice(value: number | null | undefined): string {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "Price not set";
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

function statusLabel(status: string | null | undefined): string {
  return status?.trim() || "pending";
}

function statusTextClass(status: string | null | undefined): string {
  switch (statusLabel(status).toLowerCase()) {
    case "approved":
      return "font-medium text-primary";
    case "rejected":
      return "font-medium text-destructive";
    default:
      return "font-medium text-amber-600 dark:text-amber-400";
  }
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
  return `/dashboard/seller/products${query ? `?${query}` : ""}`;
}

function ProductCard({ product }: { product: SellerProduct }) {
  const subtitle =
    (typeof product.shortDescription === "string" && product.shortDescription.trim()) ||
    (typeof product.category === "string" && product.category.trim()) ||
    "Digital product";
  const status = statusLabel(product.status);

  return (
    <article className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-primary/30">
      <div className="min-w-0">
        <h3 className="truncate text-lg font-semibold tracking-tight text-foreground">
          <Link href={`/products/${encodeURIComponent(product._id)}`} className="transition-colors hover:text-primary">
            {product.name}
          </Link>
        </h3>
        <p className="mt-0.5 truncate text-sm text-muted-foreground">{subtitle}</p>
      </div>

      <p className="mt-3 text-sm text-foreground">
        {formatPrice(product.price)} <span className="text-muted-foreground">· Status:</span>{" "}
        <span className={statusTextClass(product.status)}>{status}</span>
      </p>

      {product.rejectionReason ? (
        <p className="mt-2 rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2 text-xs text-destructive">
          Rejection reason: {product.rejectionReason}
        </p>
      ) : null}

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
        <Link
          href={`/dashboard/seller/products/${encodeURIComponent(product._id)}/edit`}
          className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          Edit
        </Link>
        <ProductDeleteButton productId={product._id} />
      </div>
    </article>
  );
}

export default async function SellerProductsPage({ searchParams }: { searchParams: SellerProductsSearchParams }) {
  const params = await searchParams;
  const search = firstParam(params.q).trim();
  const status = firstParam(params.status);
  const page = Number.parseInt(firstParam(params.page), 10) || 1;
  const limit = Number.parseInt(firstParam(params.limit), 10) || PAGE_LIMIT;

  const [{ products, total, error }, statusData] = await Promise.all([
    getSellerProducts({ search, status, page, limit }),
    getSellerProductStatuses(),
  ]);

  const statusLinks = [
    { value: "", label: "All" },
    { value: "approved", label: "Approved" },
    { value: "pending", label: "Pending" },
    { value: "rejected", label: "Rejected" },
  ];

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">DoomMart seller dashboard</p>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">My Products</h2>
        <p className="text-sm text-muted-foreground">Search, filter, edit, and manage the products you have listed.</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Products" value={statusData.total} hint="Across all statuses" />
        <StatCard label="Approved" value={statusData.approved} hint="Ready to sell" />
        <StatCard label="Pending" value={statusData.pending} hint="Awaiting approval" />
        <StatCard label="Rejected" value={statusData.rejected} hint="Not available" />
      </div>

      <form method="get" className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-end">
        <label className="flex-1">
          <span className="block text-sm font-medium text-foreground">Search</span>
          <input
            name="q"
            defaultValue={search}
            placeholder="Search by name, category, or tag"
            className="mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
        <button
          type="submit"
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Search
        </button>
        <Link
          href="/dashboard/seller/products"
          className="rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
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
          <Link
            href="/dashboard/seller/products"
            className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Retry
          </Link>
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center">
          <h3 className="text-lg font-semibold text-foreground">No products found</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {search || status
              ? "Try adjusting your search or filters."
              : "Add your first digital product to get started."}
          </p>
          {!search && !status ? (
            <Link
              href="/dashboard/seller/products/new"
              className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Add Product
            </Link>
          ) : null}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}

      {total > 0 && totalPages > 1 ? (
        <div className="flex items-center justify-between">
          <Link
            href={pageHref({ q: search, status }, page - 1)}
            className={`rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted ${page <= 1 ? "pointer-events-none opacity-50" : ""}`}
          >
            Previous
          </Link>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Link
            href={pageHref({ q: search, status }, page + 1)}
            className={`rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted ${page >= totalPages ? "pointer-events-none opacity-50" : ""}`}
          >
            Next
          </Link>
        </div>
      ) : null}
    </div>
  );
}
