"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";

import type { ProductRatingBucket, ProductReviewItem } from "@/lib/products/reviews-types";

type ProductReviewsProps = {
  productId: string;
  average: number | null;
  count: number;
  reviews: ProductReviewItem[];
  distribution: ProductRatingBucket[];
  canReview: boolean;
  userRating: number | null;
  signInHref: string;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatDate(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

function StarMeter({ value, size = "size-4" }: { value: number; size?: string }) {
  const percent = Math.max(0, Math.min(100, (value / 5) * 100));
  return (
    <span
      className="relative inline-flex"
      role="img"
      aria-label={`${value.toFixed(1)} out of 5 stars`}
    >
      <span className="flex text-muted-foreground/30">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star key={star} className={`${size} shrink-0 fill-current`} aria-hidden="true" />
        ))}
      </span>
      <span
        className="absolute inset-0 flex overflow-hidden text-primary"
        style={{ width: `${percent}%` }}
        aria-hidden="true"
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <Star key={star} className={`${size} shrink-0 fill-current`} />
        ))}
      </span>
    </span>
  );
}

export function ProductReviews({
  productId,
  average,
  count,
  reviews,
  distribution,
  canReview,
  userRating,
  signInHref,
}: ProductReviewsProps) {
  const router = useRouter();
  const [rating, setRating] = useState(userRating ?? 0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  async function submit() {
    if (rating < 1) {
      setFailed(true);
      const msg = "Pick a star rating first.";
      setMessage(msg);
      toast.warning(msg);
      return;
    }
    setBusy(true);
    setMessage(null);
    setFailed(false);
    const toastId = toast.loading("Saving your review...");
    try {
      const response = await fetch(`/api/products/${encodeURIComponent(productId)}/reviews`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ rating, comment }),
      });
      const payload = (await response.json().catch(() => null)) as { message?: string } | null;
      if (!response.ok) {
        const msg = payload?.message || "Couldn't save your rating. Please try again.";
        setFailed(true);
        setMessage(msg);
        toast.error(msg, { id: toastId });
        return;
      }
      const msg = payload?.message || "Thanks! Your rating has been saved.";
      setMessage(msg);
      toast.success(msg, { id: toastId });
      setComment("");
      router.refresh();
    } catch {
      const msg = "Couldn't save your rating. Please try again.";
      setFailed(true);
      setMessage(msg);
      toast.error(msg, { id: toastId });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-10 border-t border-border pt-8" aria-labelledby="reviews-heading">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="reviews-heading" className="text-2xl font-semibold tracking-tight text-foreground">
            Ratings &amp; Reviews
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {canReview
              ? "One review per account. Rate again anytime to update yours."
              : "Sign in to rate this product and leave a review."}
          </p>
        </div>
        {count > 0 ? (
          <p className="text-sm text-muted-foreground">
            {count} {count === 1 ? "review" : "reviews"}
          </p>
        ) : null}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-end gap-3">
            <p className="text-4xl font-semibold tracking-tight text-foreground">
              {average !== null ? average.toFixed(1) : "New"}
            </p>
            <div className="pb-1">
              <StarMeter value={average ?? 0} />
              <p className="mt-1 text-xs text-muted-foreground">
                {count > 0 ? `based on ${count} ${count === 1 ? "rating" : "ratings"}` : "no ratings yet"}
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-2">
            {distribution.map((bucket) => (
              <div key={bucket.rating} className="flex items-center gap-2 text-xs">
                <span className="w-7 text-muted-foreground">{bucket.rating}★</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-primary transition-[width] duration-700 ease-out"
                    style={{ width: count > 0 ? `${(bucket.count / count) * 100}%` : "0%" }}
                  />
                </div>
                <span className="w-6 text-right text-muted-foreground">{bucket.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <p className="text-sm font-medium text-foreground">Your rating</p>

          <div className="mt-3 flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((value) => {
              const active = (hover || rating) >= value;
              return (
                <button
                  key={value}
                  type="button"
                  disabled={!canReview || busy}
                  onMouseEnter={() => canReview && setHover(value)}
                  onMouseLeave={() => setHover(0)}
                  onClick={() => {
                    setRating(value);
                    setMessage(null);
                  }}
                  className="rounded-md p-1 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:hover:scale-100"
                  aria-label={`Rate ${value} star${value === 1 ? "" : "s"}`}
                  aria-pressed={rating === value}
                >
                  <Star
                    className={`size-6 transition-colors ${active ? "fill-primary text-primary" : "text-muted-foreground/40"}`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
            <span className="ml-2 text-sm text-muted-foreground">
              {rating > 0 ? `${rating} / 5` : "Select stars"}
            </span>
          </div>

          {canReview ? (
            <>
              <label className="mt-5 block text-sm font-medium text-foreground" htmlFor="review-text">
                Your review <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <textarea
                id="review-text"
                rows={3}
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                maxLength={2000}
                placeholder="Share your experience with this digital asset..."
                className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
              />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-muted-foreground">
                  Your rating is saved to your account.
                </p>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void submit()}
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-wait disabled:opacity-60"
                >
                  {busy ? "Saving…" : userRating ? "Update rating" : "Submit rating"}
                </button>
              </div>
            </>
          ) : (
            <div className="mt-5 rounded-xl border border-dashed border-border bg-background/40 px-4 py-5">
              <p className="text-sm text-muted-foreground">
                Ratings are tied to an account so we can show one honest review per person.
              </p>
              <Link
                href={signInHref}
                className="mt-3 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Sign in to rate
              </Link>
            </div>
          )}

          {message ? (
            <p className={`mt-3 text-xs ${failed ? "text-destructive" : "text-muted-foreground"}`}>
              {message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-8">
        <h3 className="text-sm font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          Recent reviews
        </h3>

        {reviews.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-border bg-card/40 px-6 py-10 text-center">
            <p className="text-sm font-medium text-foreground">No reviews yet.</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Be the first to share your experience with this product.
            </p>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {reviews.map((review) => (
              <li
                key={review.id}
                className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/20"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {review.userImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={review.userImage}
                        alt=""
                        width={36}
                        height={36}
                        className="size-9 rounded-full border border-border object-cover"
                      />
                    ) : (
                      <span className="inline-flex size-9 items-center justify-center rounded-full border border-primary/25 bg-secondary text-xs font-semibold text-primary">
                        {review.userName.slice(0, 1).toUpperCase()}
                      </span>
                    )}
                    <div>
                      <p className="text-sm font-semibold text-foreground">{review.userName}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(review.updatedAt ?? review.createdAt)}
                      </p>
                    </div>
                  </div>
                  <StarMeter value={review.rating} size="size-3.5" />
                </div>
                {review.comment ? (
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">{review.comment}</p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
