import { fetchAdminApi } from "@/lib/admin/api";
import { ProductModerationActions } from "@/components/dashboard/admin/product-moderation-actions";

type AdminProductsSearchParams = Promise<Record<string, string | string[] | undefined>>;

type Product = {
  id: string;
  name: string;
  category: string;
  price: number | null;
  status: string;
  seller: string;
};

function text(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function productList(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (typeof value === "object" && value !== null) {
    const record = value as Record<string, unknown>;
    for (const key of ["products", "data", "items"]) {
      if (Array.isArray(record[key])) return record[key];
    }
  }
  return [];
}

function normalizeProduct(value: unknown): Product | null {
  if (typeof value !== "object" || value === null) return null;
  const item = value as Record<string, unknown>;
  const id = typeof item._id === "string" ? item._id : typeof item.id === "string" ? item.id : "";
  if (!id) return null;
  const seller = typeof item.seller === "object" && item.seller !== null
    ? text((item.seller as Record<string, unknown>).name, "Seller")
    : text(item.sellerName, typeof item.seller === "string" ? item.seller : "Seller");
  return {
    id,
    name: text(item.name, "Untitled product"),
    category: text(item.category, "Uncategorized"),
    price: typeof item.price === "number" && Number.isFinite(item.price) ? item.price : null,
    status: text(item.status, "Active"),
    seller,
  };
}

function formatPrice(price: number | null): string {
  return price === null
    ? "Price not set"
    : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(price);
}

export default async function AdminProductsPage({ searchParams }: { searchParams: AdminProductsSearchParams }) {
  const params = await searchParams;
  const search = Array.isArray(params.q) ? params.q[0] ?? "" : params.q ?? "";
  let products: Product[] = [];
  let error: string | null = null;

  try {
    const response = await fetchAdminApi("/api/v1/admin/products", { q: search.trim(), limit: "500" });
    if (!response.ok) throw new Error(`Product service returned status ${response.status}.`);
    products = productList(await response.json())
      .map(normalizeProduct)
      .filter((product): product is Product => product !== null);
  } catch {
    error = "Products couldn’t be loaded. Check the API connection and try again.";
  }

  return (
    <section className="space-y-6">
      <header>
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">DoomMart administration</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground">Products</h1>
        <p className="mt-1 text-sm text-muted-foreground">Browse and review products across the marketplace.</p>
      </header>

      <form method="get" className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row">
        <label className="flex-1">
          <span className="sr-only">Search products</span>
          <input name="q" defaultValue={search} placeholder="Search products by name or category" className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        </label>
        <button className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">Search</button>
      </form>

      {error ? (
        <div role="alert" className="rounded-2xl border border-destructive/25 bg-destructive/5 px-6 py-8 text-sm text-destructive">{error}</div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center">
          <h2 className="text-lg font-semibold text-foreground">No products found</h2>
          <p className="mt-1 text-sm text-muted-foreground">{search ? "Try a different search." : "There are no products to show yet."}</p>
        </div>
      ) : (
        <div className="space-y-3" aria-label={`${products.length} products`}>
          {products.map((product) => (
            <article key={product.id} className="flex flex-col gap-3 rounded-2xl border border-border bg-card px-4 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div className="min-w-0">
                <h2 className="truncate font-semibold text-foreground">{product.name}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{product.category} <span aria-hidden="true">·</span> By {product.seller}</p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                <span className="font-medium text-foreground">{formatPrice(product.price)}</span>
                <span className="rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground">{product.status}</span>
                <ProductModerationActions productId={product.id} status={product.status} />
              </div>
            </article>
          ))}
        </div>
      )}
      {!error ? <p className="text-sm text-muted-foreground">Showing {products.length} product{products.length === 1 ? "" : "s"}.</p> : null}
    </section>
  );
}
