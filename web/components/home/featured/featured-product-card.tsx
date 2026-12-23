import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { getProductHref } from "@/lib/home/products";
import type { Product } from "@/lib/home/types";
import { ProductCategoryBadge, ProductRating } from "./product-badges";
import { ProductImage } from "./product-image";
import { ProductPrice } from "./product-price";

function getDescription(product: Product): string {
  const description = product.shortDescription?.trim() || product.description?.trim();
  if (description) return description;
  return "A premium digital asset crafted for ambitious creators and builders.";
}

export function FeaturedProductCard({ product }: { product: Product }) {
  const href = getProductHref(product);
  const productId = product._id ?? product.slug ?? null;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[16px] border border-border bg-card text-card-foreground shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/35 hover:shadow-xl">
      <Link
        href={href}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
        aria-label={`View ${product.name}`}
        tabIndex={-1}
      >
        <ProductImage
          name={product.name}
          thumbnail={product.imageURL}
          imageAlt={product.imageAlt}
          fileType={product.fileType}
        />
      </Link>

      <div className="flex flex-1 flex-col px-5 pt-5 pb-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {product.category ? (
              <ProductCategoryBadge category={product.category} />
            ) : (
              <span className="inline-flex items-center rounded-full border border-border bg-secondary px-2.5 py-1 text-[10px] font-medium tracking-wide text-secondary-foreground">
                Digital Product
              </span>
            )}
          </div>
          <div className="shrink-0 pt-0.5">
            <ProductRating rating={product.rating} reviewCount={product.reviewCount} />
          </div>
        </div>

        <h3 className="mt-4 text-[1.2rem] font-semibold leading-snug tracking-tight text-foreground">
          <Link
            href={href}
            className="transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {product.name}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{getDescription(product)}</p>

        <div className="mt-5 border-t border-border" />

        <div className="mt-5 flex items-end justify-between gap-3">
          <ProductPrice price={product.price} originalPrice={product.originalPrice} />

          <div className="flex shrink-0 items-center gap-2">
            {productId ? <AddToCartButton productId={productId} productName={product.name} variant="compact" /> : null}
            <Link
              href={href}
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-secondary px-4 py-2.5 text-sm font-medium text-secondary-foreground transition-all duration-200 hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              View
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
