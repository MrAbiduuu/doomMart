import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { getHomeProducts } from "@/lib/home/products";
import { Reveal } from "@/components/motion/reveal";
import type { Product } from "@/lib/home/types";
import { FeaturedProductCard } from "./featured-product-card";

function selectFeaturedProducts(products: Product[]): Product[] {
  // Only show approved products. If status is missing (current minimal API shape),
  // keep them visible rather than hiding real DB data.
  const approved = products.filter((product) => !product.status || product.status === "approved");
  const featured = approved.filter((product) => product.isFeatured === true);
  const rest = approved.filter((product) => product.isFeatured !== true);
  return [...featured, ...rest].slice(0, 6);
}

export function FeaturedProductsSkeleton() {
  return (
    <section className="border-b border-primary/15 bg-[#0a100d]" aria-labelledby="featured-products-heading-loading">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-18 lg:px-8">
        <div className="flex items-start justify-between gap-6">
          <div className="max-w-2xl">
            <h2 id="featured-products-heading-loading" className="text-3xl font-bold tracking-tight text-[#f1f5f3] sm:text-[2rem]">
              Featured Products
            </h2>
            <p className="mt-3 text-sm leading-7 text-[#98a8a2] sm:text-[15px]">
              Hand-picked premium digital assets, ready to power your next creation.
            </p>
          </div>
          <span className="mt-2 inline-flex shrink-0 items-center gap-2 text-sm font-medium text-[#d7e3de]">
            <span>View All</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="overflow-hidden rounded-[16px] border border-[#243a33] bg-[#10251e]">
              <div className="aspect-[4/3.15] animate-pulse bg-[#163028]" />
              <div className="space-y-4 px-5 pt-5 pb-5">
                <div className="flex items-center justify-between gap-4">
                  <div className="h-6 w-24 animate-pulse rounded-full bg-[#163028]" />
                  <div className="h-4 w-16 animate-pulse rounded bg-[#163028]" />
                </div>
                <div className="h-7 w-4/5 animate-pulse rounded bg-[#163028]" />
                <div className="space-y-2">
                  <div className="h-4 w-full animate-pulse rounded bg-[#163028]" />
                  <div className="h-4 w-2/3 animate-pulse rounded bg-[#163028]" />
                </div>
                <div className="border-t border-white/[0.07] pt-5">
                  <div className="flex items-center justify-between gap-4">
                    <div className="h-7 w-24 animate-pulse rounded bg-[#163028]" />
                    <div className="h-10 w-24 animate-pulse rounded-full bg-[#163028]" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <span className="sr-only">Loading featured products</span>
      </div>
    </section>
  );
}

export async function FeaturedProductsSection() {
  const { products, error } = await getHomeProducts();
  const visibleProducts = selectFeaturedProducts(products);

  return (
    <section className="border-b border-primary/15 bg-[#0a100d]" aria-labelledby="featured-products-heading">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-18 lg:px-8">
        <Reveal y={20} className="flex items-start justify-between gap-6">
          <div className="max-w-2xl">
            <h2 id="featured-products-heading" className="text-3xl font-bold tracking-tight text-[#f1f5f3] sm:text-[2rem]">
              Featured Products
            </h2>
            <p className="mt-3 text-sm leading-7 text-[#98a8a2] sm:text-[15px]">
              Hand-picked premium digital assets, ready to power your next creation.
            </p>
          </div>

          <Link
            href="/explore"
            className="group mt-2 inline-flex shrink-0 items-center gap-2 text-sm font-medium text-[#d7e3de] transition-colors hover:text-[#75c9e8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>View All</span>
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </Reveal>

        {error ? (
          <div className="mt-10 rounded-[16px] border border-destructive/25 bg-destructive/[0.06] px-6 py-8">
            <p className="text-base font-medium text-[#f1f5f3]">Featured products couldn&apos;t be loaded</p>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{error}</p>
            <p className="mt-4 text-xs text-muted-foreground/80">
              Confirm the API is running and <span className="font-mono text-[#c5eeff]">NEXT_PUBLIC_API_URL</span> is configured.
            </p>
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="mt-10 rounded-[16px] border border-primary/12 bg-[#10251e]/40 px-6 py-12 text-center">
            <p className="text-lg font-semibold text-[#f1f5f3]">No featured products yet</p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
              Approved featured products from the marketplace will appear here once they are available.
            </p>
            <Link
              href="/explore"
              className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors hover:text-[#e8d5a3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Browse marketplace
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {visibleProducts.map((product, index) => (
              <Reveal key={product._id ?? product.slug ?? `${product.name}-${index}`} delay={index * 90} y={28}>
                <FeaturedProductCard product={product} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
