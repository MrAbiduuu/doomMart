import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { getProductHref } from "@/lib/home/products";
import type { Product } from "@/lib/home/types";
import { ProductCategoryBadge, ProductRating } from "./product-badges";
import { ProductImage } from "./product-image";
import { ProductPrice } from "./product-price";

function getDescription(product: Product): string {
  const description = product.description?.trim();
  if (description) return description;
  return "A premium digital asset crafted for ambitious creators and builders.";
}

export function FeaturedProductCard({ product }: { product: Product }) {
  const href = getProductHref(product);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[16px] border border-[#243a33] bg-[#10251e] shadow-[0_10px_30px_-24px_rgba(0,0,0,0.95)] transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/35 hover:shadow-[0_24px_55px_-30px_rgba(0,0,0,1)]">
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
              <span className="inline-flex items-center rounded-full border border-white/8 bg-white/[0.03] px-2.5 py-1 text-[10px] font-medium tracking-wide text-muted-foreground">
                Digital Product
              </span>
            )}
          </div>
          <div className="shrink-0 pt-0.5">
            <ProductRating rating={product.rating} reviewCount={product.reviewCount} />
          </div>
        </div>

        <h3 className="mt-4 text-[1.2rem] font-semibold leading-snug tracking-tight text-[#f1f5f3]">
          <Link
            href={href}
            className="transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {product.name}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#9aaaa3]">{getDescription(product)}</p>

        <div className="mt-5 border-t border-white/[0.07]" />

        <div className="mt-5 flex items-end justify-between gap-4">
          <ProductPrice price={product.price} originalPrice={product.originalPrice} />

          <Link
            href={href}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#173a2d] px-4 py-2.5 text-sm font-medium text-[#eef5f2] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] transition-all duration-200 hover:bg-primary hover:text-primary-foreground hover:shadow-[0_10px_24px_-14px_rgba(197,163,91,0.85)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            View
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
