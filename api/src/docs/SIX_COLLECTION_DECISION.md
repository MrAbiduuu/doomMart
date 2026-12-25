# DoomMart Six-Business-Collection Decision (Stage 03)

## Assignment constraint (recorded)

The DoomMart development guide (Stage 03 / AGENTS instructions) states:

> "The supplied assignment mentions a mandatory **six-collection design** but does not clearly enumerate its six business collections in this documentation context."

The original assignment document is **not present in this workspace** (searched for `*assignment*` / `*brief*` outside `node_modules` and `doommart-development-guide`). Because of that, this record documents the implemented/documented mapping but **cannot claim final assignment-text verification**.

## Verified in-code / in-doc business collections (6)

These are the DoomMart business collections used by the current implementation and documented in `web/README.md`:

| # | Collection | Purpose | Key refs |
|---|---|---|---|
| 1 | `users` | Accounts/profiles, role, moderation state, cart (embedded) | Better Auth identity linkage via user id/session |
| 2 | `products` | Marketplace product listings and private file metadata (GridFS file id) | `seller._id`/seller ref |
| 3 | `reviews` | Buyer product reviews/ratings | `productId`, `userId` |
| 4 | `payments` | Stripe checkout/payment records and status | `stripeSessionId`, buyer refs |
| 5 | `orders` | Orders created from verified payments; purchased items embedded | buyer ref, payment refs, items |
| 6 | `sellerapplications` | Seller onboarding requests and admin decision | `userId`, status/reason |

## Explicitly not counted as business collections

- Better Auth infrastructure collections: `session`, `account`, `verification` (and any adapter-managed auth collections).
- Storage infrastructure: `privateProductFiles.files` / `privateProductFiles.chunks` (MongoDB GridFS).
- Operational/audit collection: `auditLogs` (admin action trail). This is a supporting collection; if the original assignment requires audit as a business collection, this mapping must be revisited.

## Embedded/derived (no new business collection)

- Cart items embedded on `users.cart`.
- Purchased line items embedded in `orders`.
- Product tags/preview metadata embedded in `products`.
- Categories are derived/configured from product/category values (no `categories` business collection).

## Verification status

- [x] Six business collections are explicitly identified and mapped to the current implementation.
- [ ] Final compliance against the original assignment's exact "six business collection" wording is **pending** because the original assignment file is unavailable in the workspace.

## API architecture note

The Express API (`api/src`) now exposes domain routers for the documented domains (auth/session, users, products/catalog, categories, creators, cart, checkout, webhooks, orders, payments, downloads, reviews, buyer/seller/seller-applications, dashboard/earnings, uploads, admin, AI, health/version). Some endpoints are full implementations (health, auth session check, products catalog/admin status, checkout, AI, reviews/categories/creators reads), while others are safe compatibility/aggregation stubs that delegate core business behavior to the existing Next.js/Mongo data flows and should be expanded as the backend becomes the primary source of truth.
