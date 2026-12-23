import type { Metadata } from "next";
import Link from "next/link";

import { FeaturedProductCard } from "@/components/home/featured/featured-product-card";
import { getCatalog } from "@/lib/products/catalog";

export const metadata: Metadata = {
  title: "Explore Products",
  description: "Browse digital products and creative assets on DoomMart.",
};

type ExploreSearchParams = Promise<Record<string, string | string[] | undefined>>;

const PAGE_SIZE = 9;

function firstParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function numberParam(value: string): number | null {
  if (!value.trim()) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

const fieldClass = "mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";

function pageHref(current: Record<string, string>, page: number): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(current)) {
    if (value) params.set(key, value);
  }
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return `/explore${query ? `?${query}` : ""}`;
}

export default async function ExplorePage({ searchParams }: { searchParams: ExploreSearchParams }) {
  const params = await searchParams;
  const q = firstParam(params.q).trim();
  const category = firstParam(params.category);
  const fileType = firstParam(params.fileType);
  const minValue = firstParam(params.min);
  const maxValue = firstParam(params.max);
  const ratingValue = firstParam(params.rating);
  const sort = firstParam(params.sort) || "recent";
  const page = Math.max(Number.parseInt(firstParam(params.page), 10) || 1, 1);

  const { products, total, totalPages, categories, fileTypes, error } = await getCatalog({
    q,
    category,
    fileType,
    min: numberParam(minValue),
    max: numberParam(maxValue),
    rating: numberParam(ratingValue),
    sort,
    page,
    limit: PAGE_SIZE,
  });

  const current = { q, category, fileType, min: minValue, max: maxValue, rating: ratingValue, sort };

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
              </div>
            ) : products.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-primary/15 bg-card/60 px-6 py-12 text-center">
                <h2 className="text-lg font-semibold">No matching products</h2>
                <p className="mt-2 text-sm text-muted-foreground">Try changing your search or filters.</p>
              </div>
            ) : (
              <>
                <p className="mt-8 text-sm text-muted-foreground">
                  {total} {total === 1 ? "product" : "products"} · page {page} of {totalPages}
                </p>
                <div className="mt-5 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {products.map((product, index) => (
                    <FeaturedProductCard key={product._id ?? product.slug ?? `${product.name}-${index}`} product={product} />
                  ))}
                </div>

                {totalPages > 1 ? (
                  <nav className="mt-8 flex items-center justify-between gap-3" aria-label="Product pages">
                    <Link
                      href={pageHref(current, page - 1)}
                      aria-disabled={page <= 1}
                      className={`rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted ${page <= 1 ? "pointer-events-none opacity-50" : ""}`}
                    >
                      Previous
                    </Link>
                    <span className="text-sm text-muted-foreground">Page {page} of {totalPages}</span>
                    <Link
                      href={pageHref(current, page + 1)}
                      aria-disabled={page >= totalPages}
                      className={`rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted ${page >= totalPages ? "pointer-events-none opacity-50" : ""}`}
                    >
                      Next
                    </Link>
                  </nav>
                ) : null}
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
