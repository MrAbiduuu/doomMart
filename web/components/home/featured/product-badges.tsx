import { Star } from "lucide-react";

export function ProductFileBadge({ fileType }: { fileType: string }) {
  return (
    <span className="inline-flex items-center rounded-md border border-white/10 bg-[#071c16]/80 px-2.5 py-1 text-[10px] font-semibold tracking-[0.08em] text-[#f1f5f3] uppercase shadow-[0_6px_16px_-10px_rgba(0,0,0,0.9)] backdrop-blur-sm">
      {fileType}
    </span>
  );
}

export function ProductCategoryBadge({ category }: { category: string }) {
  return (
    <span className="inline-flex items-center rounded-full border border-primary/20 bg-secondary px-2.5 py-1 text-[10px] font-medium tracking-wide text-secondary-foreground">
      {category}
    </span>
  );
}

export function ProductRating({
  rating,
  reviewCount,
}: {
  rating?: number;
  reviewCount?: number;
}) {
  const hasRating = typeof rating === "number" && !Number.isNaN(rating);
  const hasReviews = typeof reviewCount === "number" && !Number.isNaN(reviewCount);

  if (!hasRating && !hasReviews) {
    return <span className="text-[11px] text-muted-foreground/70">No reviews yet</span>;
  }

  return (
    <div className="inline-flex items-center gap-1.5 text-[11px]">
      <Star className="size-3.5 fill-primary text-primary" aria-hidden="true" />
      {hasRating && <span className="font-medium text-primary">{rating.toFixed(1)}</span>}
      {hasReviews && <span className="text-muted-foreground">({reviewCount})</span>}
    </div>
  );
}
