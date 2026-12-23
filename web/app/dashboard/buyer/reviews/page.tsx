import type { Metadata } from "next";
import Link from "next/link";
import { Star } from "lucide-react";

import { getServerSession } from "@/lib/auth-session";
import { getBuyerReviews, type BuyerReviewItem } from "@/lib/buyer/reviews";
import { DeleteReviewButton } from "@/components/dashboard/buyer/delete-review-button";

export const metadata: Metadata = {
  title: "My Reviews",
  description: "The reviews and ratings you've left on DoomMart products.",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatDate(value: string | null): string {
  if (!value) {
    return "";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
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
      <span className="ml-1 text-xs text-muted-foreground">{rating}/5</span>
    </span>
  );
}

function ReviewCard({ review }: { review: BuyerReviewItem }) {
  return (
    <li className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/20 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          {review.productId ? (
            <Link
              href={`/products/${encodeURIComponent(review.productId)}`}
              className="font-semibold text-foreground transition-colors hover:text-primary"
            >
              {review.productName}
            </Link>
          ) : (
            <p className="font-semibold text-foreground">{review.productName}</p>
          )}
          <p className="mt-1 text-xs text-muted-foreground">
            Sold by <span className="font-medium text-foreground">{review.sellerName}</span>
            {review.sellerEmail ? (
              <>
                {" · "}
                <a href={`mailto:${review.sellerEmail}`} className="underline-offset-4 hover:text-primary hover:underline">
                  {review.sellerEmail}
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

      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span>{formatDate(review.updatedAt ?? review.createdAt)}</span>
        <span className="rounded-full border border-border bg-secondary px-2.5 py-0.5 font-medium capitalize text-secondary-foreground">
          {review.status}
        </span>
        {review.productId ? <DeleteReviewButton productId={review.productId} /> : null}
      </div>
    </li>
  );
}

export default async function BuyerReviewsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const session = await getServerSession();
  const { reviews, total, averageRating, error } = await getBuyerReviews(session?.user.id ?? "", { search: q });

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">DoomMart buyer dashboard</p>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">My Reviews</h2>
        <p className="text-sm text-muted-foreground">
          Every rating and comment you&apos;ve given, with the product and the seller behind it.
        </p>
      </header>

      {error ? (
        <div className="rounded-2xl border border-destructive/25 bg-destructive/5 px-6 py-8">
          <h3 className="text-xl font-semibold text-foreground">Reviews couldn&apos;t be loaded</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{error}</p>
          <Link
            href="/dashboard/buyer/reviews"
            className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Retry
          </Link>
        </div>
      ) : null}

      <form method="get" className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-end">
        <label className="flex-1">
          <span className="block text-sm font-medium text-foreground">Filter by product</span>
          <input
            name="q"
            defaultValue={q}
            placeholder="Product name"
            className="mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
        <button type="submit" className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
          Filter
        </button>
        <Link href="/dashboard/buyer/reviews" className="rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted">
          Reset
        </Link>
      </form>

      <div className="flex flex-wrap gap-4 text-sm">
        <div className="rounded-2xl border border-border bg-card px-5 py-4">
          <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">Reviews Given</p>
          <p className="mt-1 text-2xl font-semibold text-foreground">{total}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card px-5 py-4">
          <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">Average Rating</p>
          <p className="mt-1 text-2xl font-semibold text-foreground">
            {averageRating !== null ? `${averageRating.toFixed(1)} / 5` : "—"}
          </p>
        </div>
      </div>

      {reviews.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center">
          <h3 className="text-lg font-semibold text-foreground">No reviews yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Once you rate a product, your review will show up here.
          </p>
          <Link
            href="/explore"
            className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Browse products
          </Link>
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
