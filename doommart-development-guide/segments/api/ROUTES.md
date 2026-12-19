# API Routes (Planned Requirements)

This document defines the **planned backend API routes** for DoomMart. It is a documentation-only route map for future implementation.

> **No code is included.** Routes may be refined during implementation, but changes must preserve requirements, security rules, and RBAC in `../../AGENTS.md`.

## Conventions (For Future Implementation)

- **Base path:** `/api/v1` (recommended; confirm during Stage 01/03)
- **Format:** JSON request/response unless otherwise noted (webhooks/downloads may differ)
- **Auth:** Better Auth session/token verification for protected routes
- **RBAC roles:** `buyer`, `seller`, `admin`
- **Validation:** Zod (or equivalent) at route boundary
- **Ownership:** Sellers/buyers may only access their own resources unless admin
- **Naming:** Resource-oriented REST routes; adjust only with documented reason

## Route Requirement Matrix

| Domain | Requirement Coverage | Primary Stages |
|---|---|---|
| Health/System | Platform bootstrapping, deployment checks | 01, 12 |
| Auth/Session | Better Auth integration, session verification | 04 |
| Users/Profile | Account profile, role-aware access | 04, 08, 10 |
| Seller Applications | Seller onboarding/approval workflow | 06, 10 |
| Products/Catalog | Public marketplace + seller product management | 05, 06 |
| Cart | Shopping cart management | 07 |
| Checkout/Orders/Payments | Stripe Checkout, orders, payment records, webhooks | 07, 08, 09, 10 |
| Downloads | Secure digital delivery for purchased products | 07, 08, 12 |
| Seller Dashboard/Analytics | Seller sales/financial metrics | 09 |
| Admin Management | Platform oversight/moderation | 10 |
| AI Recommendations | Gemini-powered recommendations | 11 |

## 1. Health & System Routes

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| GET | `/api/v1/health` | No | Public | API health check | Returns basic service status only (no secrets) |
| GET | `/api/v1/version` | No | Public | Build/version metadata (optional) | Safe metadata only; can be omitted |

## 2. Auth & Session Routes (Better Auth)

> Exact Better Auth handler paths may follow Better Auth conventions. The routes below capture required capabilities.

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| ALL | `/api/v1/auth/*` | Mixed | Public/Authenticated | Better Auth handler endpoints | Use Better Auth recommended catch-all mounting |
| GET | `/api/v1/auth/session` | Yes | Any authenticated | Get current session/user context | Used by web app for session bootstrap |
| POST | `/api/v1/auth/sign-out` | Yes | Any authenticated | End session | Must invalidate session securely |
| GET | `/api/v1/me` | Yes | Any authenticated | Current user profile + role | Server-derived identity; no client-trusted role |

## 3. Users / Profile Routes

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| GET | `/api/v1/users/me` | Yes | Any authenticated | Fetch own profile | Includes role, display name, avatar, seller status |
| PATCH | `/api/v1/users/me` | Yes | Any authenticated | Update own profile | Validate allowed fields only |
| GET | `/api/v1/admin/users` | Yes | Admin | List users | Pagination/filter/search required |
| GET | `/api/v1/admin/users/:userId` | Yes | Admin | Get user details | Include role/seller/application summary |
| PATCH | `/api/v1/admin/users/:userId/role` | Yes | Admin | Update user role | Audit action; prevent unsafe self-lockout rules |

## 4. Seller Application & Seller Profile Routes

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| POST | `/api/v1/seller-applications` | Yes | Buyer (or authenticated non-seller) | Submit seller application | One active/pending application rule |
| GET | `/api/v1/seller-applications/me` | Yes | Buyer/Seller | View own application status | Ownership enforced |
| GET | `/api/v1/admin/seller-applications` | Yes | Admin | List seller applications | Filter by status (pending/approved/rejected) |
| GET | `/api/v1/admin/seller-applications/:applicationId` | Yes | Admin | View application details | Audit-friendly response |
| PATCH | `/api/v1/admin/seller-applications/:applicationId/approve` | Yes | Admin | Approve application | Updates role/seller profile transactionally |
| PATCH | `/api/v1/admin/seller-applications/:applicationId/reject` | Yes | Admin | Reject application | Store reason (safe text) |
| GET | `/api/v1/sellers/me` | Yes | Seller | Get own seller profile/store info | Seller-only |
| PATCH | `/api/v1/sellers/me` | Yes | Seller | Update seller profile/store info | Validate public-facing fields |
| GET | `/api/v1/sellers/:sellerId` | No | Public | Public seller profile (optional) | Only public-safe fields |

## 5. Product & Catalog Routes

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| GET | `/api/v1/products` | No | Public | List marketplace products | Supports search/filter/sort/pagination |
| GET | `/api/v1/products/:productId` | No | Public | Get product details | Only published/visible products for public |
| GET | `/api/v1/products/slug/:slug` | No | Public | Get product by slug (optional) | SEO-friendly alternative |
| POST | `/api/v1/seller/products` | Yes | Seller | Create product | Seller ownership assigned server-side |
| GET | `/api/v1/seller/products` | Yes | Seller | List own products | Includes drafts/status |
| GET | `/api/v1/seller/products/:productId` | Yes | Seller | Get own product detail | Ownership enforced |
| PATCH | `/api/v1/seller/products/:productId` | Yes | Seller | Update own product | Validate status transitions |
| DELETE | `/api/v1/seller/products/:productId` | Yes | Seller | Archive/delete own product | Prefer soft-delete/archive |
| POST | `/api/v1/seller/products/:productId/assets` | Yes | Seller | Upload/register digital asset metadata | Actual file goes to private S3-compatible storage |
| GET | `/api/v1/admin/products` | Yes | Admin | List all products | Moderation view |
| PATCH | `/api/v1/admin/products/:productId/status` | Yes | Admin | Moderate product status | Approve/unpublish/disable as needed |

## 6. Cart Routes

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| GET | `/api/v1/cart` | Optional/Yes* | Buyer/Public* | Get current cart | *Strategy (guest vs auth cart) must be documented in Stage 07 |
| POST | `/api/v1/cart/items` | Optional/Yes* | Buyer/Public* | Add item to cart | Validate product availability |
| PATCH | `/api/v1/cart/items/:itemId` | Optional/Yes* | Buyer/Public* | Update cart item quantity | Enforce limits |
| DELETE | `/api/v1/cart/items/:itemId` | Optional/Yes* | Buyer/Public* | Remove cart item | Idempotent behavior preferred |
| DELETE | `/api/v1/cart` | Optional/Yes* | Buyer/Public* | Clear cart | Used after checkout reset if needed |

## 7. Checkout, Orders & Payments (Stripe)

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| POST | `/api/v1/checkout/session` | Yes | Buyer | Create Stripe Checkout session | Server calculates totals from DB |
| GET | `/api/v1/checkout/session/:sessionId` | Yes | Buyer | Get checkout session status (safe) | Ownership/scope check required |
| POST | `/api/v1/webhooks/stripe` | No (Stripe signature) | Stripe | Receive Stripe webhook events | Raw body + signature verification required |
| GET | `/api/v1/orders/me` | Yes | Buyer | List buyer orders | Pagination/filter |
| GET | `/api/v1/orders/me/:orderId` | Yes | Buyer | Get buyer order details | Ownership enforced |
| GET | `/api/v1/seller/orders` | Yes | Seller | List orders containing seller products | Seller-scoped data only |
| GET | `/api/v1/seller/orders/:orderId` | Yes | Seller | Get seller-visible order details | No other sellers' private data |
| GET | `/api/v1/admin/orders` | Yes | Admin | List all orders | Support filters by status/date |
| GET | `/api/v1/admin/payments` | Yes | Admin | List payment records | Audit/support use |

## 8. Secure Download Routes

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| GET | `/api/v1/downloads/me` | Yes | Buyer | List purchased downloadable items | Derived from verified orders |
| POST | `/api/v1/downloads/:productId/link` | Yes | Buyer | Generate secure download link/URL | Verify purchase ownership first |
| GET | `/api/v1/downloads/:productId` | Yes | Buyer/Admin | Stream/download via controlled endpoint (optional) | Prefer signed URL or secure proxy; no public file URLs |
| GET | `/api/v1/admin/download-logs` | Yes | Admin | View download/access logs (optional) | Only if logging is implemented |

## 9. Dashboard & Analytics Routes

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| GET | `/api/v1/buyer/dashboard/summary` | Yes | Buyer | Buyer dashboard summary | Orders, spend, recent purchases |
| GET | `/api/v1/seller/dashboard/summary` | Yes | Seller | Seller KPI summary | Revenue, sales count, top products |
| GET | `/api/v1/seller/analytics/sales` | Yes | Seller | Sales trends/time series | Supports chart ranges (7d/30d/etc.) |
| GET | `/api/v1/admin/dashboard/summary` | Yes | Admin | Platform overview metrics | Users, sellers, orders, revenue |
| GET | `/api/v1/admin/audit-actions` | Yes | Admin | View admin action logs (optional) | Recommended for sensitive actions |

## 10. AI Recommendation Routes (Gemini)

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| POST | `/api/v1/ai/recommendations` | Optional/Yes | Public/Buyer | Get AI product recommendations | Must fail gracefully; no secret leakage |
| POST | `/api/v1/ai/recommendations/feedback` | Yes | Buyer | Submit recommendation feedback (optional) | Only if feature is implemented |

## 11. Cross-Cutting Route Requirements (All Applicable Routes)

- [ ] Validate all params/query/body inputs.
- [ ] Enforce auth + RBAC server-side.
- [ ] Enforce resource ownership where applicable.
- [ ] Return consistent error shape (safe, no stack traces).
- [ ] Paginate list endpoints.
- [ ] Use idempotency for Stripe webhook processing.
- [ ] Log security-sensitive/admin/payment events.
- [ ] Rate-limit sensitive endpoints where feasible (auth, checkout, AI, downloads).

## 12. Stage 02 (Design System) Route Requirements

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| - | (No API routes required) | - | - | Stage 02 is frontend design-system only | No backend endpoints added in this stage; do not create placeholder business APIs |

## 12A. Stage 03 (Database & Backend Architecture) Route Requirements

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| GET | `/api/v1/health` | No | Public | Confirm backend starts | Allowed in Stage 03 |
| GET | `/api/v1/version` | No | Public (optional) | Safe version metadata | Optional |

No business routes (products, cart, checkout, auth, dashboards) in Stage 03.

## 12B. Stage 04 (Authentication & RBAC) Route Requirements

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| ALL | `/api/v1/auth/*` | Mixed | Public/Authenticated | Better Auth handler routes | Mount per documented Express integration |
| GET | `/api/v1/auth/session` | Yes | Any authenticated | Current session context | Server-verified |
| POST | `/api/v1/auth/sign-out` | Yes | Any authenticated | End session | Invalidates Better Auth session |
| GET | `/api/v1/me` | Yes | Any authenticated | Current trusted identity/role/status | Never from request body |

No seller/admin/product/cart/payment business endpoints in Stage 04.

## 12C. Stage 05 (Public Marketplace) Route Requirements

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| GET | `/api/v1/products/featured?limit=6` | No | Public | Featured approved products | Backend limit 6 |
| GET | `/api/v1/products/trending?limit=...` | No | Public | Trending approved products | Sort by `totalSales` |
| GET | `/api/v1/products/recent?limit=...` | No | Public | Recently added approved products | Sort by creation date |
| GET | `/api/v1/products?...` | No | Public | Explore/search/filter/sort/paginate | `q`, `category`, `minPrice`, `maxPrice`, `rating`, `fileType`, `sort`, `page`, `limit` |
| GET | `/api/v1/products/:productId` | No | Public | Product detail | Public-safe fields only |
| GET | `/api/v1/products/:productId/reviews` | No | Public | Verified/approved product reviews | No private buyer data |
| GET | `/api/v1/reviews?limit=4` | No | Public | Homepage customer reviews | Approved/moderated only |
| GET | `/api/v1/creators/featured?limit=...` | No | Public | Featured approved sellers/creators | Public-safe profile fields |
| GET | `/api/v1/creators/:creatorId` | No | Public | Creator public profile | No private application/admin data |
| GET | `/api/v1/creators/:creatorId/products` | No | Public | Creator approved products | Supports pagination |

## 12D. Stage 06 (Seller Applications & Product Management) Route Requirements

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| POST | `/api/v1/seller-applications` | Yes | Buyer | Submit application | Duplicate pending blocked |
| GET | `/api/v1/seller-applications/me` | Yes | Buyer/Seller | Own status | Ownership enforced |
| GET | `/api/v1/admin/seller-applications` | Yes | Admin | List applications | Status filter |
| GET | `/api/v1/admin/seller-applications/:applicationId` | Yes | Admin | Application detail | Audit-friendly |
| PATCH | `/api/v1/admin/seller-applications/:applicationId/approve` | Yes | Admin | Approve + role change | Backend role change |
| PATCH | `/api/v1/admin/seller-applications/:applicationId/reject` | Yes | Admin | Reject + reason | Reason required |
| GET | `/api/v1/categories` | Yes | Seller/Admin | Active categories | Config/enum, not new collection |
| POST | `/api/v1/uploads/product-file` | Yes | Seller | Private product file upload | MIME/size validation |
| POST | `/api/v1/uploads/product-images` | Yes | Seller | Thumbnail/preview uploads | Private/controlled storage |
| POST | `/api/v1/uploads/confirm` | Yes | Seller | Confirm upload metadata | Verify key/ownership |
| GET | `/api/v1/sellers/me` | Yes | Seller | Own seller profile | Populated after approval |
| PATCH | `/api/v1/sellers/me` | Yes | Seller | Update own seller profile | Whitelisted fields |
| POST | `/api/v1/seller/products` | Yes | Seller | Create product | Status `pending` |
| GET | `/api/v1/seller/products` | Yes | Seller | List own products | Search/filter/pagination |
| GET | `/api/v1/seller/products/:productId` | Yes | Seller | Own product detail | Ownership enforced |
| PATCH | `/api/v1/seller/products/:productId` | Yes | Seller | Update own product | Important edits reset pending |
| PATCH | `/api/v1/seller/products/:productId/archive` | Yes | Seller | Archive own product | Prefer soft-delete |
| DELETE | `/api/v1/seller/products/:productId` | Yes | Seller | Delete own product | Confirmation + ownership |
| GET | `/api/v1/admin/products` | Yes | Admin | List all products | Moderation |
| PATCH | `/api/v1/admin/products/:productId/status` | Yes | Admin | Approve/reject/moderate | Reason when rejected |

## 12E. Stage 07 (Cart, Checkout & Stripe) Route Requirements

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| GET | `/api/v1/cart` | Yes | Buyer | View cart | Authenticated buyer cart |
| POST | `/api/v1/cart/items` | Yes | Buyer | Add product | No duplicates; approved only |
| PATCH | `/api/v1/cart/items/:itemId` | Yes | Buyer | Update item | Server validates |
| DELETE | `/api/v1/cart/items/:itemId` | Yes | Buyer | Remove item | Ownership enforced |
| DELETE | `/api/v1/cart` | Yes | Buyer | Clear cart | Documented flow |
| POST | `/api/v1/checkout/session` | Yes | Buyer | Create Stripe Checkout Session | Server-calculated line items |
| GET | `/api/v1/checkout/session/:sessionId` | Yes | Buyer | Safe status lookup | Ownership enforced |
| POST | `/api/v1/webhooks/stripe` | Signature | Stripe | Webhook receiver | Raw body + signature verification |
| GET | `/api/v1/orders/me` | Yes | Buyer | Orders | Pagination/status filter |
| GET | `/api/v1/orders/me/:orderId` | Yes | Buyer | Order detail | Ownership enforced |
| GET | `/api/v1/payments/:paymentId` | Yes | Buyer/Admin | Actual payment status | Used by result pages |
| GET | `/api/v1/seller/orders` | Yes | Seller | Seller order context | For earnings |
| GET | `/api/v1/seller/earnings` | Yes | Seller | Verified earnings | 10% commission / 90% net |
| GET | `/api/v1/admin/payments` | Yes | Admin | Payment audit | Admin only |
| POST | `/api/v1/downloads/:productId/link` | Yes | Buyer | Short-lived private URL | Paid ownership required |
| GET | `/api/v1/admin/download-logs` | Yes | Admin | Download logs | Optional |

## 12F. Stage 08 (Buyer Dashboard) Route Requirements

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| GET | `/api/v1/buyer/dashboard/summary` | Yes | Buyer | Overview statistics | MongoDB aggregation; buyer-scoped |
| GET | `/api/v1/buyer/purchases` | Yes | Buyer | Purchase history | Filter + pagination |
| GET | `/api/v1/buyer/purchases/:orderId` | Yes | Buyer | Order detail | Ownership enforced |
| GET | `/api/v1/buyer/purchases/:orderId/payment` | Yes | Buyer | Transaction details | Verified payment record |
| GET | `/api/v1/buyer/reviews` | Yes | Buyer | Own reviews | Filter/pagination |
| POST | `/api/v1/buyer/reviews` | Yes | Buyer | Create review | Paid purchase required; one per product |
| PATCH | `/api/v1/buyer/reviews/:reviewId` | Yes | Buyer | Update own review | Ownership enforced |
| DELETE | `/api/v1/buyer/reviews/:reviewId` | Yes | Buyer | Delete own review | Ownership enforced |
| GET | `/api/v1/buyer/profile` | Yes | Buyer | Profile data | Safe fields only |
| PATCH | `/api/v1/buyer/profile` | Yes | Buyer | Update profile | Whitelisted fields only |
| GET | `/api/v1/buyer/downloads` | Yes | Buyer | Paid owned downloads | From paid orders |
| GET | `/api/v1/buyer/activity` | Yes | Buyer | Recent activity | Derived from existing records |

Note: `/api/v1/downloads/:productId/link` from Stage 07 is reused for short-lived download URLs.

## 12G. Stage 09 (Seller Dashboard) Route Requirements

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| GET | `/api/v1/seller/dashboard/summary` | Yes | Seller | Overview statistics | MongoDB aggregation |
| GET | `/api/v1/seller/products` | Yes | Seller | Own products | Reuse Stage 06 |
| GET | `/api/v1/seller/dashboard/product-status` | Yes | Seller | Status distribution | Aggregation |
| GET | `/api/v1/seller/sales` | Yes | Seller | Verified paid sales | Date/product filters, pagination |
| GET | `/api/v1/seller/sales/:saleId` | Yes | Seller | Sale detail | Ownership enforced |
| GET | `/api/v1/seller/earnings` | Yes | Seller | Earnings summary/history | Verified sales; 10%/90% |
| GET | `/api/v1/seller/earnings/monthly` | Yes | Seller | Monthly earnings series | Recharts data |
| GET | `/api/v1/seller/reviews` | Yes | Seller | Reviews on own products | Read-only; product/rating filters |
| GET | `/api/v1/seller/profile` | Yes | Seller | Own profile | Safe fields |
| PATCH | `/api/v1/seller/profile` | Yes | Seller | Update profile | Whitelisted fields only |

Reuse: Stage 06 product CRUD; Stage 07 seller orders/earnings breakdown. Note: `/api/v1/seller/analytics` and `/api/v1/seller/orders` are legacy route names that should redirect or map to the canonical routes above.

## 12H. Stage 10 (Admin Dashboard) Route Requirements

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| GET | `/api/v1/admin/dashboard/summary` | Yes | Admin | Platform overview | Aggregation; verified revenue only |
| GET | `/api/v1/admin/dashboard/charts` | Yes | Admin | Chart series | Sales/revenue/registration/category |
| GET | `/api/v1/admin/users` | Yes | Admin | User list | Search/filter/pagination |
| GET | `/api/v1/admin/users/:userId` | Yes | Admin | User detail | Safe fields |
| PATCH | `/api/v1/admin/users/:userId/role` | Yes | Admin | Change role | Validated transitions; last-admin protection |
| PATCH | `/api/v1/admin/users/:userId/block` | Yes | Admin | Block user | Audited |
| PATCH | `/api/v1/admin/users/:userId/unblock` | Yes | Admin | Unblock user | Audited |
| GET | `/api/v1/admin/seller-applications` | Yes | Admin | Application list | Status filter |
| GET | `/api/v1/admin/seller-applications/:applicationId` | Yes | Admin | Application detail | Audit-friendly |
| PATCH | `/api/v1/admin/seller-applications/:applicationId/approve` | Yes | Admin | Approve + role change | Backend role change |
| PATCH | `/api/v1/admin/seller-applications/:applicationId/reject` | Yes | Admin | Reject | Reason required |
| GET | `/api/v1/admin/products` | Yes | Admin | Product list | Status filter/search/pagination |
| GET | `/api/v1/admin/products/:productId` | Yes | Admin | Product detail | Moderation view |
| PATCH | `/api/v1/admin/products/:productId/status` | Yes | Admin | Moderate status | Reason when rejected; approval history |
| PATCH | `/api/v1/admin/products/:productId/archive` | Yes | Admin | Archive product | Audited |
| DELETE | `/api/v1/admin/products/:productId` | Yes | Admin | Delete product | Confirmation; audited |
| GET | `/api/v1/admin/orders` | Yes | Admin | Order list | ID/email search, status filter, pagination |
| GET | `/api/v1/admin/orders/:orderId` | Yes | Admin | Order detail | Verified status only |
| GET | `/api/v1/admin/orders/:orderId/payment` | Yes | Admin | Transaction detail | Verified payment record |
| GET | `/api/v1/admin/payments` | Yes | Admin | Payment list | Transaction ID search/status filter |
| GET | `/api/v1/admin/payments/:paymentId` | Yes | Admin | Payment detail | Safe Stripe validation metadata only |
| GET | `/api/v1/admin/reviews` | Yes | Admin | Review list | Product/rating/status filters |
| GET | `/api/v1/admin/reviews/:reviewId` | Yes | Admin | Review detail | Moderation history |
| DELETE | `/api/v1/admin/reviews/:reviewId` | Yes | Admin | Remove review | Moderation reason required |
| GET | `/api/v1/admin/audit-actions` | Yes | Admin | Audit log | If audit storage exists; documented mechanism |

## 12I. Stage 11 (AI & Advanced Challenges) Route Requirements

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| POST | `/api/v1/ai/recommendations` | Optional/rate-limited | Public or Buyer | Rank approved products from query | Gemini server-side; verified product IDs |
| POST | `/api/v1/ai/recommendations/feedback` | Yes | Buyer | Recommendation feedback | Optional; only if implemented |

Verify/harden existing routes (do not duplicate): `GET /api/v1/products?...` (Stage 05 search/filter/sort/pagination), aggregation endpoints (Stages 08-10), auth/RBAC middleware helpers.

## 13. Ambiguity / Verification Notes

- The **six-business-collection requirement** must be preserved and verified against the original assignment before Stage 03 is finalized. Route design must not claim schema compliance without that verification.
- Cart strategy was resolved in Stage 07 as authenticated-buyer cart only; no guest checkout.
- Download delivery mechanism (signed URL redirect vs secure streaming proxy) must be chosen in Stage 07/08 with security justification.
- Stage 06 active categories must not introduce a new business collection unless the original assignment explicitly requires it; use config/enum and document the decision.
- Admin audit storage must use a documented existing mechanism unless a new collection is explicitly required by the original assignment; flag this ambiguity before implementation.
- Stage 11 AI/optional features must not add business collections; document any embedded fields in Stage 03 notes and defer optional features unless verified.