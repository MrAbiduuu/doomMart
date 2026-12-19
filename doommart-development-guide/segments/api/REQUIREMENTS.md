# API Segment Requirements (Planned)

This file defines **backend/API requirements** for DoomMart. It is documentation-only (no code).

> Follow the root rules in `../../AGENTS.md`. Do not invent missing assignment requirements. Preserve and verify the **six-business-collection requirement** against the original assignment before finalizing Stage 03.

## 1. Scope

- Node.js + Express.js + TypeScript API
- MongoDB Atlas data layer
- Better Auth + MongoDB adapter integration
- Secure session/token verification
- RBAC (`buyer`, `seller`, `admin`) and ownership checks
- Stripe Checkout + Stripe webhooks
- Private S3-compatible digital file storage and secure download access
- Gemini API recommendation service integration
- Zod validation, consistent errors, logging/auditability

## 1A. Stage 02 Route Requirements (Design System)

- [ ] No API routes are required for Stage 02 (frontend design-system stage).
- [ ] Do not create placeholder business endpoints for Stage 02.
- [ ] Keep existing planned route map unchanged except documented Stage 02 note in `ROUTES.md`.

## 1B. Stage 03 Requirements (Database & Backend Architecture)

- [ ] Document and verify the six-business-collection constraint before finalizing schema.
- [ ] Define six proposed business collections (`users`, `sellerapplications`, `products`, `orders`, `reviews`, `payments`) and embedded records.
- [ ] Define TypeScript interfaces and MongoDB schemas with validation.
- [ ] Implement modular architecture (routes/controllers/services/models/validators/middlewares/utilities/config).
- [ ] Implement centralized response/error handling and API standards.
- [ ] Define indexes and documentation files for Stage 03.
- [ ] Health/version routes only; no business/auth/payment/dashboard endpoints yet.

## 1C. Stage 04 Requirements (Authentication & RBAC)

- [ ] Configure Better Auth with MongoDB Adapter, secure cookies, trusted origins, and dev/prod URLs.
- [ ] Implement registration validation and server-assigned buyer role.
- [ ] Implement email/password login, Google social login, logout, sessions, and expiration handling.
- [ ] Implement documented Express session verification via Better Auth capabilities.
- [ ] Implement `verifyToken`, `verifyAdmin`, `verifySeller`, `verifyBuyer`, and `verifyActiveAccount`.
- [ ] Enforce exactly three roles: admin, seller, buyer.
- [ ] Enforce account blocking, last-active-admin protection, and safe role changes server-side.
- [ ] Never trust client-provided role/userId/ownership IDs.
- [ ] Document exact Better Auth-to-Express verification mechanism.

## 1D. Stage 05 Requirements (Public Marketplace)

- [ ] Expose real public APIs for featured/trending/recent products, explore search/filter/sort/pagination, product details, reviews, and creators.
- [ ] Return only approved products and approved/moderated reviews.
- [ ] Support combined query params: `q`, `category`, `minPrice`, `maxPrice`, `rating`, `fileType`, `sort`, `page`, `limit`.
- [ ] Never expose private storage identifiers, admin notes, rejection reasons, or private application data.
- [ ] Use Stage 03 collections only; document any `featured`/`verifiedPurchase` field additions in schema notes.

## 1E. Stage 06 Requirements (Seller Management)

- [ ] Implement buyer seller-application APIs with duplicate pending prevention and backend-only role promotion.
- [ ] Implement admin approve/reject APIs with required rejection reason and recorded decision/timestamp/status.
- [ ] Implement dynamic active categories from config/enum; do not add a categories business collection without verification.
- [ ] Implement private upload authorization and storage-key registration; never expose raw private URLs.
- [ ] Implement seller product create/list/detail/update/archive/delete APIs with strict ownership checks.
- [ ] Reset products to pending on important edits and block protected field mass assignment.
- [ ] Implement admin product moderation APIs.
- [ ] Prevent sellers from approving products or changing sales/rating/commission/ownership.

## 1F. Stage 07 Requirements (Cart, Checkout & Stripe)

- [ ] Implement authenticated buyer-only cart with no duplicate products and server-validated prices.
- [ ] Create Stripe Checkout Sessions backend-side with database-calculated line items.
- [ ] Verify buyer, approval, availability, prices, and duplicate ownership before checkout.
- [ ] Implement webhook raw-body handling, signature verification, idempotency, amount/currency verification.
- [ ] Update orders/payments only from verified webhook events; never from redirects.
- [ ] Apply 10% commission / 90% seller net from verified successful sales with auditable breakdown.
- [ ] Generate short-lived private download URLs only after verified paid ownership.
- [ ] Document Stripe env vars and webhook configuration without secret values.

## 1G. Stage 08 Requirements (Buyer Dashboard)

- [ ] Enforce verifyToken, verifyActiveAccount, and verifyBuyer on all buyer routes; derive buyerId from verified session only.
- [ ] Scope every query (orders, payments, reviews, downloads, activity) to the authenticated buyer.
- [ ] Use MongoDB aggregation for overview statistics from real records.
- [ ] Implement paginated, filtered purchase history with ownership-checked order and payment detail.
- [ ] Implement review create/update/delete with verified-purchase eligibility, one review per product constraint, and seller self-review blocking.
- [ ] Implement profile GET/PATCH with whitelisted fields only.
- [ ] Implement download list from paid owned products and reuse Stage 07 short-lived URL generation.
- [ ] Add unique buyer/product index on reviews; no new business collection for download activity without verification.

## 1H. Stage 09 Requirements (Seller Dashboard)

- [ ] Enforce verifyToken, verifyActiveAccount, verifySeller; only approved, active Sellers.
- [ ] Scope every product/order/payment/review/earnings query to the authenticated Seller's own resources.
- [ ] Use MongoDB aggregation for overview, status distribution, best sellers, monthly sales/earnings, and average rating.
- [ ] Include only verified paid transactions and approved products in sales/earnings metrics.
- [ ] Apply 10% commission / 90% net from Stage 07 auditable breakdown; never accept client commission values.
- [ ] Provide sales/earnings/reviews with filters and pagination; seller reviews are read-only.
- [ ] Implement seller profile GET/PATCH with whitelisted fields only.
- [ ] No payout automation and no new business collection for analytics.

## 1I. Stage 10 Requirements (Admin Dashboard)

- [ ] Enforce verifyToken, verifyActiveAccount, verifyAdmin on all admin routes; derive actor from verified session.
- [ ] Implement aggregation-based platform overview and chart series from real records; verified revenue only.
- [ ] Implement user list/detail/role/block/unblock with exactly three roles, validated transitions, last-active-Admin protection, and audit records.
- [ ] Implement seller application decisions with required rejection reason and backend role change.
- [ ] Implement product moderation with required rejection reason, approval history, and no protected-field mutation.
- [ ] Implement order/payment lookup with search/filter/pagination; no manual paid marking; safe Stripe metadata only.
- [ ] Implement review list/detail/remove with moderation reason and history.
- [ ] Expose admin audit actions where storage exists; flag the audit-collection ambiguity and add no unapproved collection.

## 1J. Stage 11 Requirements (AI & Advanced Challenges)

- [ ] Implement Gemini recommendations server-side only; API key in env vars, never in client/docs values.
- [ ] Validate/sanitize queries, enforce size limits, rate limiting, timeout, and safe output parsing.
- [ ] Retrieve approved products, bound context, verify returned product IDs, and return real MongoDB records.
- [ ] Verify/harden Stage 05 combined search/filter/sort/pagination with MongoDB-only filtering and whitelisted sorts.
- [ ] Verify pagination metadata on at least two pages and aggregation/index usage for analytics.
- [ ] Verify reusable verifyToken/role/ownership/blocking helpers with correct HTTP status codes.
- [ ] No new business collection for AI/optional features without verification.

## 2. Functional Requirements

### 2.1 Health & Platform
- [ ] Provide health endpoint for uptime/deployment checks.
- [ ] Expose only safe, non-secret service metadata.

### 2.2 Authentication & Session
- [ ] Mount Better Auth handler routes.
- [ ] Provide session/current-user endpoint for web app bootstrap.
- [ ] Verify session/token server-side for all protected routes.
- [ ] Support secure sign-out/session invalidation.

### 2.3 Users & Roles
- [ ] Store and return user role (`buyer`, `seller`, `admin`).
- [ ] Allow users to read/update own profile (allowed fields only).
- [ ] Allow admin to list users and manage roles with safeguards.
- [ ] Prevent privilege escalation via client-controlled role fields.

### 2.4 Seller Applications & Seller Profiles
- [ ] Allow eligible authenticated users to submit seller applications.
- [ ] Enforce one active/pending application rule (or documented equivalent).
- [ ] Allow admin to list/review/approve/reject applications.
- [ ] On approval, apply role/profile updates transactionally and audit the action.
- [ ] Allow sellers to manage own seller profile/store info.

### 2.5 Products & Catalog
- [ ] Public endpoints return only published/visible products.
- [ ] Support catalog listing with search, filters, sort, and pagination.
- [ ] Support product detail by ID (and optional slug).
- [ ] Allow sellers to create/read/update/archive their own products.
- [ ] Allow admin to list/moderate product status.
- [ ] Store digital asset metadata and private storage keys (never public raw file URLs).

### 2.6 Cart
- [ ] Support cart read/add/update/remove/clear operations.
- [ ] Validate product existence, availability, and quantity limits.
- [ ] Document cart strategy in Stage 07 (guest cart vs authenticated-only cart).

### 2.7 Checkout, Orders & Payments (Stripe)
- [ ] Create Stripe Checkout sessions server-side using DB-verified prices/totals.
- [ ] Persist order and payment records with clear statuses.
- [ ] Handle Stripe webhooks with signature verification.
- [ ] Process webhook events idempotently (safe on retries/duplicates).
- [ ] Update order/payment state only from verified payment events.
- [ ] Provide buyer, seller-scoped, and admin order/payment views.

### 2.8 Secure Digital Downloads
- [ ] Store digital files in private S3-compatible storage.
- [ ] Authorize download access only for verified purchasers (and admin where appropriate).
- [ ] Issue time-limited signed URLs or secure controlled download responses.
- [ ] Log download/access events when implemented (recommended).

### 2.9 Dashboards & Analytics
- [ ] Provide buyer dashboard summary (orders/spend/recent purchases).
- [ ] Provide seller dashboard summary and sales analytics (seller-scoped only).
- [ ] Provide admin dashboard summary (users/sellers/orders/revenue).
- [ ] Support date-range filters for analytics endpoints.

### 2.10 AI Recommendations (Gemini)
- [ ] Provide recommendation endpoint using Gemini API.
- [ ] Accept only validated, minimal input context.
- [ ] Handle AI failures gracefully with safe fallback response.
- [ ] Never expose secrets, raw prompts with secrets, or unsafe content.

## 3. Security & Compliance Requirements

- [ ] Validate all request params/query/body with Zod (or equivalent).
- [ ] Enforce RBAC on every protected route.
- [ ] Enforce ownership checks for buyer/seller resources.
- [ ] Verify Stripe webhook signatures using raw request body.
- [ ] Use environment variables for secrets/config; no hardcoded secrets.
- [ ] Return safe error responses (no stack traces/secrets).
- [ ] Apply rate limiting/abuse protection on sensitive endpoints (auth, checkout, AI, downloads).
- [ ] Add audit logs for admin actions and payment state changes (recommended/where applicable).

## 4. Data & Schema Requirements

- [ ] Use MongoDB Atlas with typed schemas/models.
- [ ] Define clear status enums (application, product, order, payment).
- [ ] Add indexes for common lookups (user/email/role, product listing filters, orders by buyer/seller, payments by provider ID).
- [ ] Ensure data supports order history, seller analytics, and download authorization.
- [ ] **Six-business-collection requirement:** preserve and verify exact collection list against original assignment before Stage 03 is finalized; do not claim compliance by assumption.

## 5. API Route Map (Reference)

See `ROUTES.md` in this folder for the planned route list covering:
- Health/system
- Auth/session
- Users/profile/admin user management
- Seller applications/profiles
- Products/catalog
- Cart
- Checkout/orders/payments/webhooks
- Secure downloads
- Dashboard analytics
- AI recommendations
