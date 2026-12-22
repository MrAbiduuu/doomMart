"use client";

import { useState } from "react";
import { Star } from "lucide-react";

export function ProductReviews({
  reviewCount,
}: {
  reviewCount?: number;
}) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);

  return (
    <section className="mt-10 border-t border-border pt-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            Verified Buyer Reviews
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Leave a review (verified purchasers only)
          </p>
        </div>
        {typeof reviewCount === "number" && reviewCount > 0 ? (
          <p className="text-sm text-muted-foreground">
            {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
          </p>
        ) : null}
      </div>

      <div className="mt-6 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <p className="text-sm font-medium text-foreground">Your rating</p>
        <div className="mt-3 flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((value) => {
            const active = (hover || rating) >= value;
            return (
              <button
                key={value}
                type="button"
                onMouseEnter={() => setHover(value)}
                onMouseLeave={() => setHover(0)}
                onClick={() => setRating(value)}
                className="rounded-md p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={`Rate ${value} star${value === 1 ? "" : "s"}`}
              >
                <Star
                  className={`size-5 ${active ? "fill-primary text-primary" : "text-muted-foreground/40"}`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
          <span className="ml-2 text-sm text-muted-foreground">
            {rating > 0 ? `${rating} / 5` : "Select stars"}
          </span>
        </div>

        <label className="mt-5 block text-sm font-medium text-foreground" htmlFor="review-text">
          Your review
        </label>
        <textarea
          id="review-text"
          rows={4}
          placeholder="Share your experience with this digital asset..."
          className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
        />
        <div className="mt-4 flex items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            Reviews can be submitted after purchase (coming soon).
          </p>
          <button
            type="button"
            disabled
            className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground opacity-50 cursor-not-allowed"
          >
            Submit Review
          </button>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-dashed border-border bg-card/40 px-6 py-10 text-center">
        <p className="text-sm font-medium text-foreground">No reviews yet.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Be the first verified buyer to share your experience.
        </p>
      </div>
    </section>
  );
}
