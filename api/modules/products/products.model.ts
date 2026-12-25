import type { ObjectId } from "mongodb";

export type ProductStatus = "pending" | "approved" | "rejected" | "archived";

export interface ProductModerationEntry {
  status: string;
  reason?: string;
  adminId: string;
  adminName: string;
  at: Date;
}

export interface Product extends Record<string, unknown> {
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
  rejectionReason?: string;
  moderationHistory?: ProductModerationEntry[];
  createdAt?: Date;
  updatedAt?: Date;
}
