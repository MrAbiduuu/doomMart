export type ProductStatus = "pending" | "approved" | "rejected";

export interface Product {
  _id?: string;
  name: string;
  slug?: string;
  category?: string;
  fileType?: string;
  description?: string;
  price?: number | null;
  originalPrice?: number | null;
  rating?: number;
  reviewCount?: number;
  isFeatured?: boolean;
  status?: ProductStatus;
  thumbnail?: string;
  seller?: {
    name?: string;
    _id?: string;
  } | string;
}

export interface ProductsResult {
  products: Product[];
  error: string | null;
}
