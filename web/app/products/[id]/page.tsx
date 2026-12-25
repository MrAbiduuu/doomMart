import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, Package, Star } from "lucide-react";

import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { BuyNowButton } from "@/components/products/buy-now-button";
import { ProductReviews } from "@/components/products/product-reviews";
import { getServerSession } from "@/lib/auth-session";
import { formatPrice, getDiscountPercent, getProductById } from "@/lib/home/products";
import { getProductReviews } from "@/lib/products/reviews";

type ProductPageProps = {
  params: Promise<{ id: string }>;
};

function isRemoteSrc(src: string) {
  return /^https?:\/\//i.test(src);
}

function getSellerName(seller: unknown): string {
  if (seller && typeof seller === "object" && "name" in seller) {
    const name = (seller as { name?: unknown }).name;
    if (typeof name === "string" && name.trim()) return name.trim();
  }
  if (typeof seller === "string" && seller.trim()) return seller.trim();
  return "DoomMart Creator";
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const { product } = await getProductById(id);
  if (!product) return { title: "Product not found" };

  return {
    title: product.name,
    description: product.description || `View details for ${product.name} on DoomMart.`,
  };
}

export default async function ProductDetailsPage({ params }: ProductPageProps) {
  const { id } = await params;
  const { product, error } = await getProductById(id);

  if (error) {
    return (
      <main className="min-h-[70svh]">
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <Link href="/explore" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to explore
          </Link>
          <div className="mt-6 rounded-2xl border border-destructive/25 bg-destructive/[0.06] px-6 py-8">
            <h1 className="text-xl font-semibold text-foreground">Product couldn&apos;t be loaded</h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{error}</p>
          </div>
        </section>
      </main>
    );
  }

  if (!product) {
    notFound();
  }

  const name = product.name;
  const image = product.imageURL || product.thumbnail || product.image;
  const currentPrice = formatPrice(product.price);
  const originalPrice = formatPrice(product.originalPrice);
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const productKey = String(product._id ?? id);
  const session = await getServerSession();
  const reviewsData = await getProductReviews(productKey, session?.user?.id);
  const rating =
    reviewsData.count > 0
      ? reviewsData.average
      : typeof product.rating === "number"
        ? product.rating
        : null;
  const reviewCount =
    reviewsData.count > 0
      ? reviewsData.count
      : typeof product.reviewCount === "number"
        ? product.reviewCount
        : null;
  const tags = [product.category, product.fileType].filter(
    (value): value is string => typeof value === "string" && value.trim().length > 0
  );
  const sellerName = getSellerName(product.seller);
  const formatLabel = product.fileType?.trim() || "Digital";
  const sizeLabel = product.fileSize?.trim() || "Digital download";

  return (
    <main className="min-h-[70svh]">
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to explore
          </Link>
          <p className="text-xs text-muted-foreground">
            Product ID: <span className="font-mono text-foreground/80">{product._id ?? id}</span>
          </p>
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10">
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="relative aspect-[4/3.4] bg-secondary">
              {image ? (
                <Image
                  src={image}
                  alt={product.imageAlt || name}
                  fill
                  priority
                  unoptimized={isRemoteSrc(image)}
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-secondary via-background to-accent">
                  <div className="flex flex-col items-center gap-4 px-6 text-center">
                    <div className="rounded-2xl border border-primary/20 bg-background/70 p-5 shadow-sm">
                      <Package className="size-10 text-primary" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">DoomMart Digital Asset</p>
                      <p className="mt-1 text-xs text-muted-foreground">Preview image not available</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="absolute left-4 top-4">
                <span className="inline-flex rounded-md border border-white/10 bg-[#071c16]/80 px-3 py-1.5 text-[11px] font-semibold tracking-[0.08em] text-[#f1f5f3] uppercase backdrop-blur-sm">
                  Preview
                </span>
              </div>
            </div>
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold tracking-[0.14em] text-primary uppercase">
              {product.category || "Digital Product"}
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {name}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
              <div className="inline-flex items-center gap-1.5">
                <Star className="size-4 fill-primary text-primary" aria-hidden="true" />
                {rating !== null ? (
                  <span className="font-medium text-foreground">{rating.toFixed(1)}</span>
                ) : (
                  <span className="font-medium text-foreground">New</span>
                )}
                <span className="text-muted-foreground">
                  ({reviewCount ?? 0} {reviewCount === 1 ? "review" : "reviews"})
                </span>
              </div>
              <span className="text-muted-foreground">•</span>
              <span className="text-muted-foreground">
                {typeof product.salesCount === "number"
                  ? `${product.salesCount} ${product.salesCount === 1 ? "sale" : "sales"}`
                  : "Sales info unavailable"}
              </span>
            </div>

            <div className="mt-6 flex flex-wrap items-end gap-3">
              <span className="text-4xl font-semibold tracking-tight text-primary">
                {currentPrice ?? "Price unavailable"}
              </span>
              {originalPrice && originalPrice !== currentPrice ? (
                <span className="pb-1 text-lg text-muted-foreground line-through">{originalPrice}</span>
              ) : null}
              {discount !== null ? (
                <span className="mb-1 inline-flex rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                  Save {discount}%
                </span>
              ) : null}
            </div>

            <p className="mt-6 text-base leading-7 text-muted-foreground">
              {product.description?.trim() ||
                "A premium digital asset crafted for ambitious creators and builders."}
            </p>

            <dl className="mt-6 grid gap-3 rounded-2xl border border-border bg-card/60 p-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Format</dt>
                <dd className="mt-1 text-sm font-medium text-foreground">{formatLabel}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Size</dt>
                <dd className="mt-1 text-sm font-medium text-foreground">{sizeLabel}</dd>
              </div>
            </dl>

            {tags.length > 0 ? (
              <div className="mt-5 flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground"
                  >
                    #{tag.toLowerCase().replace(/[^a-z0-9]+/g, "-")}
                  </span>
                ))}
              </div>
            ) : null}

            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-start">
              <BuyNowButton productName={name} productId={productKey} />
              <AddToCartButton productId={productKey} productName={name} />
              <p className="text-xs leading-5 text-muted-foreground sm:max-w-[16rem] sm:pt-2">
                Secure payment with Stripe. Your digital download will be ready after payment.
              </p>
            </div>

            <div className="mt-8 border-t border-border pt-6">
              <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">Creator</p>
              <div className="mt-3 flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary ring-1 ring-primary/20">
                  {sellerName.slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-foreground">{sellerName}</p>
                    <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-foreground">
                      <BadgeCheck className="size-3 text-primary" aria-hidden="true" />
                      Creator
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Independent digital creator on DoomMart.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <ProductReviews
          productId={productKey}
          average={reviewsData.average}
          count={reviewsData.count}
          reviews={reviewsData.reviews}
          distribution={reviewsData.distribution}
          canReview={Boolean(session?.user)}
          userRating={reviewsData.viewerRating}
          signInHref={`/sign-in?callbackUrl=${encodeURIComponent(`/products/${productKey}`)}`}
        />
      </section>
    </main>
  );
}
