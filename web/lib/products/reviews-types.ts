export interface ProductReviewItem {
  id: string;
  userName: string;
  userImage: string | null;
  rating: number;
  comment: string;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface ProductRatingBucket {
  rating: number;
  count: number;
}

export interface ProductReviewsData {
  reviews: ProductReviewItem[];
  average: number | null;
  count: number;
  distribution: ProductRatingBucket[];
  viewerRating: number | null;
  error: string | null;
}
