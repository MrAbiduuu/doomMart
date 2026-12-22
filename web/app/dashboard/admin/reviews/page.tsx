import Link from "next/link";

import { ReviewModerationActions } from "@/components/dashboard/admin/review-moderation-actions";
import { getAdminReviews, type AdminReview } from "@/lib/admin/reviews";

type AdminReviewsSearchParams = Promise<Record<string, string | string[] | undefined>>;

const PAGE_LIMIT = 10;

function firstParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function formatDate(value: string | null): string {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

function Stars({ rating }: { rating: number | null }) {
  if (rating === null) {
    return <span className="text-muted-foreground">—</span>;
  }
  const rounded = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <span className="inline-flex items-center gap-1" aria-label={`${rating} out of 5 stars`}>
      <span aria-hidden="true" className="text-primary">
        {"★".repeat(rounded)}
        <span className="text-muted-foreground/40">{"★".repeat(5 - rounded)}</span>
      </span>
      <span className="text-xs text-muted-foreground">{rating.toFixed(1)}</span>
    </span>
  );
}

function pageHref(current: { product?: string; rating?: string; status?: string }, page?: number): string {
  const params = new URLSearchParams();
  if (current.product) {
    params.set("product", current.product);
  }
  if (current.rating) {
    params.set("rating", current.rating);
  }
  if (current.status) {
    params.set("status", current.status);
  }
  if (page && page > 1) {
    params.set("page", String(page));
  }
  const query = params.toString();
  return `/dashboard/admin/reviews${query ? `?${query}` : ""}`;
}

function ReviewRow({ review }: { review: AdminReview }) {
  return (
    <tr className="border-t border-border align-top transition-colors hover:bg-muted/40">
      <td className="px-4 py-3 font-medium text-foreground">{review.reviewerName}</td>
      <td className="px-4 py-3 text-muted-foreground">{review.productName}</td>
      <td className="px-4 py-3">
        <Stars rating={review.rating} />
      </td>
      <td className="max-w-[320px] px-4 py-3 text-muted-foreground">
        <p className="line-clamp-3">{review.comment || "—"}</p>
      </td>
      <td className="px-4 py-3 text-muted-foreground">{formatDate(review.createdAt)}</td>
      <td className="px-4 py-3">
        <ReviewModerationActions reviewId={review.id} />
      </td>
    </tr>
  );
}

export default async function AdminReviewsPage({ searchParams }: { searchParams: AdminReviewsSearchParams }) {
  const params = await searchParams;
  const product = firstParam(params.product).trim();
  const rating = firstParam(params.rating);
  const status = firstParam(params.status);
  const page = Number.parseInt(firstParam(params.page), 10) || 1;
  const limit = Number.parseInt(firstParam(params.limit), 10) || PAGE_LIMIT;

  const { reviews, total, error } = await getAdminReviews({ product, rating, status, page, limit });
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">DoomMart admin dashboard</p>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Reviews</h2>
        <p className="text-sm text-muted-foreground">
          Moderate customer reviews. Removal requires a reason and is recorded in the moderation history.
        </p>
      </header>

      <form method="get" className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-end">
        <label className="flex-1">
          <span className="block text-sm font-medium text-foreground">Product ID</span>
          <input
            name="product"
            defaultValue={product}
            placeholder="Filter by product ID"
            className="mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
        <label>
          <span className="block text-sm font-medium text-foreground">Rating</span>
          <select
            name="rating"
            defaultValue={rating}
            className="mt-1.5 h-11 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">Any rating</option>
            {[5, 4, 3, 2, 1].map((value) => (
              <option key={value} value={value}>
                {value} stars
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="block text-sm font-medium text-foreground">Status</span>
          <select
            name="status"
            defaultValue={status}
            className="mt-1.5 h-11 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">Any status</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
          </select>
        </label>
        <button type="submit" className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
          Filter
        </button>
        <Link href="/dashboard/admin/reviews" className="rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted">
          Reset
        </Link>
      </form>

      {error ? (
        <div className="rounded-2xl border border-destructive/25 bg-destructive/5 px-6 py-8">
          <h3 className="text-xl font-semibold text-foreground">Reviews couldn&apos;t be loaded</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{error}</p>
          <Link href="/dashboard/admin/reviews" className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
            Retry
          </Link>
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center">
          <h3 className="text-lg font-semibold text-foreground">No reviews found</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {product || rating || status ? "Try adjusting your filters." : "No customer reviews yet."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary/50 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Reviewer</th>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Rating</th>
                  <th className="px-4 py-3 font-medium">Comment</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Moderation</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((review) => (
                  <ReviewRow key={review.id} review={review} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {total > 0 && totalPages > 1 ? (
        <div className="flex items-center justify-between">
          <Link href={pageHref({ product, rating, status }, page - 1)} className={`rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted ${page <= 1 ? "pointer-events-none opacity-50" : ""}`}>
            Previous
          </Link>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages} · {total} reviews
          </span>
          <Link href={pageHref({ product, rating, status }, page + 1)} className={`rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted ${page >= totalPages ? "pointer-events-none opacity-50" : ""}`}>
            Next
          </Link>
        </div>
      ) : null}
    </div>
  );
}
