import type { Metadata } from "next";
import Link from "next/link";
import { Star } from "lucide-react";

import { getServerSession } from "@/lib/auth-session";
import { getSellerReviews, type SellerReviewItem } from "@/lib/seller/reviews";

export const metadata: Metadata = {
  title: "Seller reviews",
  description: "Read-only reviews buyers left on your products.",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatDate(value: string | null): string {
  if (!value) {
    return "";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

function Stars({ rating }: { rating: number | null }) {
  if (rating === null) {
    return <span className="text-xs text-muted-foreground">Not rated</span>;
  }
  const rounded = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={`size-4 ${value <= rounded ? "fill-primary text-primary" : "text-muted-foreground/30"}`}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

function ReviewCard({ review }: { review: SellerReviewItem }) {
  return (
    <li className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold text-foreground">{review.productName}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            By <span className="font-medium text-foreground">{review.buyerName}</span>
            {review.buyerEmail ? (
              <>
                {" · "}
                <a href={`mailto:${review.buyerEmail}`} className="underline-offset-4 hover:text-primary hover:underline">
                  {review.buyerEmail}
                </a>
              </>
            ) : null}
          </p>
        </div>
        <Stars rating={review.rating} />
      </div>
      {review.comment ? (
        <p className="mt-3 text-sm leading-7 text-muted-foreground">{review.comment}</p>
      ) : (
        <p className="mt-3 text-sm italic text-muted-foreground">No comment left.</p>
      )}
      <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
        <span>{formatDate(review.createdAt)}</span>
        <span className="rounded-full border border-border bg-secondary px-2.5 py-0.5 font-medium capitalize text-secondary-foreground">
          {review.status}
        </span>
      </div>
    </li>
  );
}

type SellerReviewsPageProps = { searchParams: Promise<{ product?: string; rating?: string }> };

export default async function SellerReviewsPage({ searchParams }: SellerReviewsPageProps) {
  const { product = "", rating = "" } = await searchParams;
  const session = await getServerSession();
  const { reviews, total, averageRating, productOptions, error } = await getSellerReviews(
    session?.user.id ?? "",
    { product, rating: Number.parseInt(rating, 10) || null }
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">DoomMart seller dashboard</p>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Reviews</h2>
        <p className="text-sm text-muted-foreground">
          Read-only feedback buyers left on your products. You can&apos;t edit or delete customer reviews.
        </p>
      </header>

      {error ? (
        <div className="rounded-2xl border border-destructive/25 bg-destructive/5 px-6 py-8">
          <h3 className="text-xl font-semibold text-foreground">Reviews couldn&apos;t be loaded</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{error}</p>
          <Link href="/dashboard/seller/reviews" className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
            Retry
          </Link>
        </div>
      ) : null}

      <form method="get" className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-end">
        <label className="flex-1">
          <span className="block text-sm font-medium text-foreground">Product</span>
          <select name="product" defaultValue={product} className="mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <option value="">All products</option>
            {productOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="block text-sm font-medium text-foreground">Rating</span>
          <select name="rating" defaultValue={rating} className="mt-1.5 h-11 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <option value="">Any rating</option>
            {[5, 4, 3, 2, 1].map((value) => (
              <option key={value} value={value}>
                {value} stars
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
          Filter
        </button>
        <Link href="/dashboard/seller/reviews" className="rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted">
          Reset
        </Link>
      </form>

      <div className="flex flex-wrap gap-4 text-sm">
        <div className="rounded-2xl border border-border bg-card px-5 py-4">
          <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">Reviews</p>
          <p className="mt-1 text-2xl font-semibold text-foreground">{total}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card px-5 py-4">
          <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">Average Rating</p>
          <p className="mt-1 text-2xl font-semibold text-foreground">
            {averageRating !== null ? `${averageRating.toFixed(1)} / 5` : "—"}
          </p>
        </div>
      </div>

      {reviews.length === 0 && !error ? (
        <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center">
          <h3 className="text-lg font-semibold text-foreground">No reviews yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">Reviews buyers leave on your products will appear here.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </ul>
      )}
    </div>
  );
}
