import type { ObjectId } from "mongodb";

export type ProductStatus = "pending" | "approved" | "rejected";

export interface Product {
  _id?: ObjectId | string;
  name: string;
  slug: string;
  category: string;
  fileType: string;
  description: string;
  shortDescription?: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  imageURL?: string;
  imageAlt?: string;
  isFeatured: boolean;
  status: ProductStatus;
  tags?: string[];
  seller?: { _id: string; name: string };
  digitalFileId?: ObjectId | string;
  digitalFileName?: string;
  createdAt?: Date;
}
