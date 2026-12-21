import Link from "next/link";
import { ArrowRight } from "lucide-react";

import type { Product } from "@/lib/home/types";
import { FeaturedProductCard } from "./featured-product-card";

interface FeaturedProductsProps {
  products: Product[];
  error: string | null;
}

function selectFeaturedProducts(products: Product[]): Product[] {
  // Only show approved products. If status is missing (current minimal API shape),
  // keep them visible rather than hiding real DB data; once status is enforced, this stays safe.
  const approved = products.filter((product) => !product.status || product.status === "approved");
  const featured = approved.filter((product) => product.isFeatured === true);
  const rest = approved.filter((product) => product.isFeatured !== true);
  return [...featured, ...rest].slice(0, 6);
}

export function FeaturedProductsSection({ products, error }: FeaturedProductsProps) {
  const visibleProducts = selectFeaturedProducts(products);

  return (
    <section className="border-b border-primary/15 bg-[#0a100d]" aria-labelledby="featured-products-heading">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-18 lg:px-8">
        <div className="flex items-start justify-between gap-6">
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
        </div>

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
              <FeaturedProductCard
                key={product._id ?? product.slug ?? `${product.name}-${index}`}
                product={product}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
