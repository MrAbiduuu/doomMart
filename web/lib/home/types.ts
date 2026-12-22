export type ProductStatus = "pending" | "approved" | "rejected";

export interface Product {
  _id?: string;
  name: string;
  slug?: string;
  category?: string;
  fileType?: string;
  description?: string;
  shortDescription?: string;
  tags?: string[];
  price?: number | null;
  originalPrice?: number | null;
  rating?: number;
  reviewCount?: number;
  salesCount?: number;
  fileSize?: string;
  isFeatured?: boolean;
  createdAt?: string | Date;
  status?: ProductStatus;
  imageURL?: string;
  imageAlt?: string;
  thumbnail?: string;
  image?: string;
  seller?: {
    name?: string;
    _id?: string;
  } | string;
}

export interface ProductsResult {
  products: Product[];
  error: string | null;
}
