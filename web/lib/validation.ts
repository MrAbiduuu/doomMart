import { z } from "zod";

/**
 * Runtime validation for critical boundaries (request bodies) and for the
 * documents we write to MongoDB - the project's schema layer.
 */

/* Request bodies --------------------------------------------------------- */

export const cartAddSchema = z.object({
  productId: z.string().trim().min(1).max(200),
});

export const checkoutRequestSchema = z.union([
  z.object({ fromCart: z.literal(true) }),
  z.object({ productId: z.string().trim().min(1).max(200) }),
]);

export const reviewSubmissionSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().max(2000).optional().default(""),
});

export const sellerApplicationSchema = z.object({
  storeName: z.string().trim().min(2).max(80),
  storeDescription: z.string().trim().min(10).max(1000),
});

/* Document shapes (MongoDB writes) --------------------------------------- */

export const productDocumentSchema = z
  .object({
    name: z.string().min(1),
    price: z.number().nonnegative(),
    status: z.string().optional(),
    category: z.string().optional(),
  })
  .passthrough();

export const reviewDocumentSchema = z
  .object({
    productId: z.string().min(1),
    userId: z.string().min(1),
    rating: z.number().int().min(1).max(5),
  })
  .passthrough();

export const paymentDocumentSchema = z
  .object({
    stripeSessionId: z.string().min(1),
    amountCents: z.number().int().nonnegative(),
    currency: z.string().regex(/^[a-z]{3}$/),
    status: z.string().min(1),
  })
  .passthrough();

export const orderDocumentSchema = z
  .object({
    orderId: z.string().min(1),
    total: z.number().nonnegative(),
    amountCents: z.number().int().nonnegative(),
    currency: z.string().regex(/^[a-z]{3}$/),
    paymentStatus: z.string().min(1),
    orderStatus: z.string().min(1),
  })
  .passthrough();
