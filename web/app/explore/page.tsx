import type { Metadata } from "next";

import { FeaturedProductCard } from "@/components/home/featured/featured-product-card";
import { getHomeProducts } from "@/lib/home/products";
import type { Product } from "@/lib/home/types";

export const metadata: Metadata = {
  title: "Explore Products",
  description: "Browse digital products and creative assets on DoomMart.",
};

type ExploreSearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function productAddedTime(product: Product): number {
  if (product.createdAt) {
    const timestamp = product.createdAt instanceof Date
      ? product.createdAt.getTime()
      : new Date(product.createdAt).getTime();
    if (Number.isFinite(timestamp)) return timestamp;
  }

  // MongoDB ObjectIds begin with a four byte creation timestamp.
  const objectIdTimestamp = product._id?.match(/^[a-f\d]{8}/i)?.[0];
  return objectIdTimestamp ? Number.parseInt(objectIdTimestamp, 16) * 1000 : 0;
}

function getVisibleProducts(
  products: Product[],
  filters: { q: string; category: string; fileType: string; min: number | null; max: number | null; rating: number | null; sort: string }
) {
  const query = filters.q.toLocaleLowerCase();
  const filtered = products.filter((product) => {
    if (product.status && product.status !== "approved") return false;
    if (filters.category && product.category !== filters.category) return false;
    if (filters.fileType && product.fileType !== filters.fileType) return false;
    if (filters.min !== null && (typeof product.price !== "number" || product.price < filters.min)) return false;
    if (filters.max !== null && (typeof product.price !== "number" || product.price > filters.max)) return false;
    if (filters.rating !== null && (typeof product.rating !== "number" || product.rating < filters.rating)) return false;
    if (query && !`${product.name} ${product.description ?? ""} ${product.category ?? ""} ${product.fileType ?? ""}`.toLocaleLowerCase().includes(query)) return false;
    return true;
  });

  return filtered.sort((a, b) => {
    switch (filters.sort) {
      case "price-asc":
        return (a.price ?? Number.POSITIVE_INFINITY) - (b.price ?? Number.POSITIVE_INFINITY);
      case "price-desc":
        return (b.price ?? Number.NEGATIVE_INFINITY) - (a.price ?? Number.NEGATIVE_INFINITY);
      case "rating":
        return (b.rating ?? 0) - (a.rating ?? 0);
      case "recent":
      default:
        return productAddedTime(b) - productAddedTime(a);
    }
  });
}

function uniqueValues(products: Product[], key: "category" | "fileType") {
  return [...new Set(products.map((product) => product[key]?.trim()).filter((value): value is string => Boolean(value)))].sort((a, b) => a.localeCompare(b));
}

function numberParam(value: string): number | null {
  if (!value.trim()) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

const fieldClass = "mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default async function ExplorePage({ searchParams }: { searchParams: ExploreSearchParams }) {
  const params = await searchParams;
  const q = firstParam(params.q).trim();
  const category = firstParam(params.category);
  const fileType = firstParam(params.fileType);
  const minValue = firstParam(params.min);
  const maxValue = firstParam(params.max);
  const ratingValue = firstParam(params.rating);
  const sort = firstParam(params.sort) || "recent";
  const { products, error } = await getHomeProducts();
  const approvedProducts = products.filter((product) => !product.status || product.status === "approved");
  const categories = uniqueValues(approvedProducts, "category");
  const fileTypes = uniqueValues(approvedProducts, "fileType");
  const visibleProducts = getVisibleProducts(products, {
    q,
    category,
    fileType,
    min: numberParam(minValue),
    max: numberParam(maxValue),
    rating: numberParam(ratingValue),
    sort,
  });

  return (
    <main className="min-h-[70svh]">
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">DoomMart marketplace</p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">Explore products</h1>
            <p className="mt-4 text-base leading-7 text-muted-foreground">Discover digital tools and creative assets from independent creators.</p>
          </div>

        </div>

        <div className="mt-9 grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        <form method="get" className="h-fit rounded-2xl border border-border bg-card/70 p-4 sm:p-5">
          <input type="hidden" name="q" value={q} />
          <input type="hidden" name="sort" value={sort} />
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-foreground">Filters</h2>
            <a href="/explore" className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-primary hover:underline">Reset Filters</a>
          </div>
          <div className="mt-4 grid gap-4">
            <label className="text-sm font-medium text-foreground">Category
              <select name="category" defaultValue={category} className={fieldClass}>
                <option value="">All Categories</option>
                {categories.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-sm font-medium text-foreground">Min $
                <input name="min" type="number" min="0" step="0.01" defaultValue={minValue} placeholder="0" className={fieldClass} />
              </label>
              <label className="text-sm font-medium text-foreground">Max $
                <input name="max" type="number" min="0" step="0.01" defaultValue={maxValue} placeholder="Any" className={fieldClass} />
              </label>
            </div>
            <label className="text-sm font-medium text-foreground">Min Rating
              <select name="rating" defaultValue={ratingValue} className={fieldClass}>
                <option value="">Any Rating</option>
                {[4, 3, 2, 1].map((value) => <option key={value} value={value}>{value}+ stars</option>)}
              </select>
            </label>
            <label className="text-sm font-medium text-foreground">File Type
              <select name="fileType" defaultValue={fileType} className={fieldClass}>
                <option value="">All Types</option>
                {fileTypes.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <button className="mt-1 h-11 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">Apply Filters</button>
          </div>
        </form>

        <div className="min-w-0">
          <div className="flex flex-col gap-3 sm:flex-row">
          <form method="get" className="flex w-full flex-col gap-2 sm:flex-row">
            <label className="sr-only" htmlFor="product-search">Search products</label>
            <input id="product-search" name="q" type="search" defaultValue={q} placeholder="Search products..." className="h-12 min-w-0 flex-1 rounded-lg border border-border bg-background px-4 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring" />
            <input type="hidden" name="category" value={category} />
            <input type="hidden" name="fileType" value={fileType} />
            <input type="hidden" name="min" value={minValue} />
            <input type="hidden" name="max" value={maxValue} />
            <input type="hidden" name="rating" value={ratingValue} />
            <input type="hidden" name="sort" value={sort} />
            <button className="h-12 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">Search</button>
          </form>
          <form method="get" className="flex gap-2 sm:w-56">
            <input type="hidden" name="q" value={q} />
            <input type="hidden" name="category" value={category} />
            <input type="hidden" name="fileType" value={fileType} />
            <input type="hidden" name="min" value={minValue} />
            <input type="hidden" name="max" value={maxValue} />
            <input type="hidden" name="rating" value={ratingValue} />
            <label className="sr-only" htmlFor="sort-products">Sort products</label>
            <select id="sort-products" name="sort" defaultValue={sort} className="h-12 min-w-0 flex-1 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="recent">Recently Added</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
            <button className="h-12 rounded-lg border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent">Sort</button>
          </form>
          </div>

        {error ? (
          <div className="mt-8 rounded-2xl border border-destructive/25 bg-destructive/[0.06] px-6 py-8">
            <h2 className="text-lg font-semibold">Products couldn&apos;t be loaded</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{error}</p>
            <p className="mt-3 text-xs text-muted-foreground">Check that the backend is running and <code className="font-mono text-primary">API_URL</code> is set in your environment.</p>
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-primary/15 bg-card/60 px-6 py-12 text-center">
            <h2 className="text-lg font-semibold">No matching products</h2>
            <p className="mt-2 text-sm text-muted-foreground">Try changing your search or filters.</p>
          </div>
        ) : (
          <>
            <p className="mt-8 text-sm text-muted-foreground">{visibleProducts.length} {visibleProducts.length === 1 ? "product" : "products"}</p>
            <div className="mt-5 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {visibleProducts.map((product, index) => (
                <FeaturedProductCard key={product._id ?? product.slug ?? `${product.name}-${index}`} product={product} />
              ))}
            </div>
          </>
        )}
        </div>
        </div>
      </section>
    </main>
  );
}
