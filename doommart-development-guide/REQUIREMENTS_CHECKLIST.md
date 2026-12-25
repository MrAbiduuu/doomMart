# DoomMart Requirements Checklist

This checklist tracks the DoomMart requirements that must be preserved during future implementation. It is a documentation aid, not a substitute for the original assignment.

> **Rule:** Do not invent missing assignment requirements. If a requirement is unclear, mark it as needing verification and document the assumption where implementation occurs.

> **Current implementation snapshot (verify before claiming a checkbox):** Marketplace, auth/RBAC, seller applications, cart/Stripe checkout with webhook verification, orders, private downloads, all three dashboards, reviews, admin moderation/audit, server-side search/pagination, indexes, DoomBot chat + Gemini AI product recommendations, and reusable API auth/role/ownership middleware are implemented and verified. Still open: the remaining Express domain modules, Zod/React Hook Form coverage, automated tests, deployment configuration, and the S3-compatible storage option (downloads currently use private GridFS in MongoDB).

## How to Use This Checklist

- Mark items as `[x]` only when implemented and verified.
- Use `[ ]` for not started / not verified.
- Add notes for partial completion, evidence, or ambiguity.
- Preserve requirement intent even if implementation details evolve.

## A. Core Product & Documentation Requirements

- [ ] DoomMart is implemented as a premium digital marketplace concept with the winter-apocalypse brand identity.
- [ ] Tagline is preserved: "The World May End. Creativity Won't."
- [ ] Design identity colors are applied consistently (Midnight Forest, Deep Emerald, Antique Gold, Champagne Gold, Glacier Blue, Ice Blue, Snow White, Dark Surface).
- [ ] Documentation remains agent-independent (usable by OpenCode, Codex, and other agents).
- [ ] Stage-based implementation workflow is followed (no premature future-stage implementation).

## B. Functional Requirements (High-Level)

- [ ] Public users can browse the marketplace and view product details.
- [ ] Users can register/sign in securely.
- [ ] Authenticated buyers can purchase digital products.
- [ ] Authenticated buyers can access purchased digital downloads securely.
- [ ] Sellers can apply for seller access / be onboarded as sellers.
- [ ] Approved sellers can create and manage digital products.
- [ ] Admins can manage platform operations (users, seller applications, products/orders oversight as defined).
- [ ] Platform supports end-to-end digital commerce flow (browse -> cart/checkout -> payment -> order -> download).

## C. User Roles & RBAC

- [ ] `buyer` role exists and is enforced.
- [ ] `seller` role exists and is enforced.
- [ ] `admin` role exists and is enforced.
- [ ] Role-based route/page access is enforced in the frontend.
- [ ] Role-based API authorization is enforced in the backend (server-side).
- [ ] Ownership checks are enforced where applicable (e.g., seller owns product, buyer owns order/download).
- [ ] Unauthorized access returns safe errors and does not leak sensitive data.

## D. Authentication Requirements

- [ ] Better Auth is used for authentication.
- [ ] MongoDB adapter is used with Better Auth.
- [ ] Secure session/token verification is implemented for protected backend operations.
- [ ] Sign-up/sign-in/sign-out flows work correctly.
- [ ] Session persistence and expiry/invalid-session handling are implemented.
- [ ] Auth flows are protected against common security issues (validation, CSRF considerations where relevant, secure cookies/settings as applicable).

## E. Marketplace Requirements (Public)

- [ ] Homepage/landing page communicates DoomMart brand and value proposition.
- [ ] Marketplace/catalog page lists products with key metadata (name, price, category/type, seller/brand if available).
- [ ] Canonical explore route is `/explore`; legacy `/marketplace` redirects if retained.
- [ ] Product detail page (`/products/[id]`) shows complete product information and verified reviews.
- [ ] Creator profile route (`/creators/[id]`) shows public seller information and approved product listings.
- [ ] `/about`, `/contact`, `/privacy`, and `/terms` provide complete responsive content layouts.
- [ ] Search/filter/sort/pagination capabilities work with real backend records and URL query parameters.
- [ ] Featured products (six via backend limit), trending products, recently added products, featured creators, and genuine reviews are dynamically fetched.
- [ ] Public pages use real data only; no fake products, ratings, reviews, or static marketplace data.
- [ ] Product cards/pages follow DoomMart design system.
- [ ] Empty/loading/error/retry states are handled.

## F. Seller Management Requirements

- [ ] Seller application/request flow exists at `/become-seller`; `/become-seller/status` shows status.
- [ ] Only authenticated Buyers can apply; duplicate pending applications are blocked.
- [ ] Admin can review/approve/reject seller applications; rejection reason is required.
- [ ] Approval changes Buyer role to Seller through backend logic.
- [ ] Pending/rejected applicants cannot access Seller Dashboard.
- [ ] Seller profile/store information can be created/managed.
- [ ] Seller can create digital products via `/dashboard/seller/products/add`.
- [ ] New products start as Pending; important edits return them to Pending.
- [ ] Seller can edit/update/archive/delete own products via `/dashboard/seller/products`.
- [ ] Sellers only access own products/files and cannot change approval status, sales, ratings, ownership, or commission.
- [ ] Product management includes digital asset/file metadata and private storage identifiers only (no public file URLs).
- [ ] Active categories load dynamically without adding a new business collection unless verified.

## G. Cart, Checkout & Stripe Payment Requirements

- [ ] Authenticated Buyer cart supports view/add/update/remove and prevents duplicate product entries.
- [ ] Cart strategy is authenticated-buyer only; no guest checkout.
- [ ] Backend validates cart products and prices; frontend prices are never trusted.
- [ ] Checkout flow uses backend-created Stripe Checkout Sessions only.
- [ ] `/payment/success`, `/payment/failed`, and `/payment/cancelled` fetch real status from Express.
- [ ] Stripe webhooks use raw body handling, signature verification, amount/currency verification, and idempotency.
- [ ] Orders are created/updated only from verified payment events, not frontend redirects.
- [ ] Order/payment records persist transaction references for auditing and dashboard use.
- [ ] Seller earnings reflect 10% platform commission / 90% seller net from verified successful sales with auditable per-item breakdown.
- [ ] Stripe environment variables and webhook configuration are documented without secrets.

## H. Digital Product Delivery / Downloads

- [ ] Digital files are stored in private S3-compatible storage (not publicly exposed by default).
- [ ] Download access is restricted to authorized buyers (and admins where appropriate).
- [ ] Download links/URLs are short-lived private URLs generated by the backend.
- [ ] Paid order, buyer identity, and product ownership are verified before granting download access.
- [ ] Storage credentials and permanent private file links are never exposed.
- [ ] Download/access errors are handled gracefully and securely.

## I. Dashboard Requirements

### Buyer Dashboard
- [ ] Buyer dashboard statistics come from MongoDB aggregation over actual records (purchases, amount spent, downloadable products, reviews).
- [ ] Buyer can view paginated purchase history with order and verified transaction details.
- [ ] Buyer can view recent purchases/downloads, quick links, and derived recent activity.
- [ ] Buyer can create/update/delete/filter own reviews with verified-purchase eligibility, one per product, backend duplicate prevention, and seller self-review blocking.
- [ ] Buyer can access purchased downloads only from paid owned products via backend-generated short-lived URLs.
- [ ] Buyer can edit only permitted profile fields; role/status/auth identifiers are protected.
- [ ] All buyer dashboard data is scoped to the authenticated active Buyer; other buyers' data is inaccessible.

### Seller Dashboard
- [ ] Only approved, active Sellers can access seller dashboard pages/APIs; pending/rejected applicants and buyers are blocked.
- [ ] Seller can view product management area with search, status filters, pagination, and own-product-only access.
- [ ] Seller overview stats and charts come from real MongoDB aggregation (products/status/sales/earnings/rating, monthly performance, best sellers).
- [ ] Seller sales include only verified paid transactions with date/product filters and 10% commission / 90% net breakdown.
- [ ] Seller earnings show gross/commission/estimated net and monthly history from verified sales; no payout automation.
- [ ] Pending/unapproved products cannot generate sales or earnings entries.
- [ ] Seller can view read-only reviews on own products with product/rating filters; cannot edit/delete customer reviews.
- [ ] Seller can update only permitted profile/store fields; role/status/financial fields are protected.
- [ ] Seller dashboard data is scoped to the seller's own resources; no client-side full-collection calculations.

### Admin Dashboard
- [ ] Only authenticated, active Admins can access Admin pages/APIs; all other roles blocked.
- [ ] Admin overview metrics/charts come from real MongoDB aggregation (users/sellers/buyers/products/pending/orders/verified revenue, monthly sales/revenue, registrations, categories).
- [ ] Exactly three roles are enforced; role transitions validated; only active Admin protected from demotion/blocking.
- [ ] Admin can manage users with search/filter, view details, change role, block/unblock; actions audited.
- [ ] Admin can review seller applications and approve/reject with required rejection reason and backend role change.
- [ ] Admin can manage/moderate products/listings (approve/reject/archive/delete) with required reason and approval history.
- [ ] Admin can view/search orders and payments with status filters and safe details; cannot manually mark unverified orders paid.
- [ ] Admin can view/remove reviews with required moderation reason and recorded history.
- [ ] Admin actions are protected by RBAC, validated, and logged/auditable where appropriate.
- [ ] No sensitive payment credentials, card data, or private storage identifiers are exposed.

## J. AI Integration Requirements (Gemini)

- [x] Google Gemini API is integrated through Express for product recommendations using real approved marketplace products.
- [x] Gemini API key remains server-side; no secret in frontend/docs/client bundles.
- [x] Recommendation endpoint validates/sanitizes queries, enforces rate limits and size limits, sets timeouts, and parses model output safely.
- [x] Returned product IDs are verified against retrieved MongoDB records; no invented names/prices/sellers/IDs.
- [x] Dedicated `/ai/recommendations` UI provides query input, example prompts, loading, real product cards, detail links, empty/error/retry states.
- [x] AI prompts/inputs avoid unnecessary personal information.
- [x] AI feature failures degrade gracefully (fallback UI/logic).
- [x] AI outputs are clearly presented as suggestions/recommendations.

## K. Technical Challenges / Advanced Requirements

- [ ] Challenge 1: MongoDB server-side search by name/description/tags with combined category/price/rating/file-type filters and whitelisted sorts.
- [ ] Challenge 2: Pagination with total/current page/total pages/page size/results, working with filters and sorting on at least two pages.
- [ ] Challenge 3: MongoDB aggregation for sales/revenue/earnings/commission/ratings/performance/monthly/registrations/category with appropriate indexes and no client-side full-collection calculations.
- [x] Challenge 4: Reusable verifyToken/role/ownership/blocking helpers with correct HTTP status codes.
- [x] AI recommendation feature is implemented as an advanced capability (Stage 11).
- [ ] Optional improvements (wishlist, comparison, coupons, seller verification, notifications) are deferred unless documented and six-collection compliant.
- [ ] Any additional advanced challenges are explicitly listed in stage documentation before implementation (no invention after the fact).

## L. Database & Data Modeling Requirements

- [ ] MongoDB Atlas is used as the primary database.
- [ ] Mongoose (or equivalent schema layer) models/schemas are defined with validation.
- [ ] Data relationships support users, seller profiles/applications, products, carts/orders/payments, and downloads/purchases.
- [ ] Indexes are added for common query paths (catalog filters, user/order lookups, etc.).
- [ ] Data integrity rules are enforced (status enums, required fields, ownership references).

### Six-Business-Collection Requirement (Preserve + Verify)

- [x] **Requirement preserved:** The project must satisfy the "six-business-collection requirement" as stated in the original assignment.
- [x] **Ambiguity flagged (verification required):** The exact meaning of "six business collections" is not fully specified in this documentation context (e.g., which six collections/entities count as "business collections"). Original assignment file is not present in this workspace; see `api/src/docs/SIX_COLLECTION_DECISION.md`.
- [ ] Implementation team verifies the exact collection list against the original assignment before Stage 03 is finalized. **Blocked by missing original assignment file in workspace.**
- [x] Stage 03 documentation/implementation explicitly maps the final schema to the verified six-collection requirement (workspace-verified mapping). Mapped business collections: `users`, `products`, `reviews`, `payments`, `orders`, `sellerapplications`; Better Auth/GridFS/audit are supporting infrastructure collections.

**Notes (do not guess):**
- Possible interpretations may include domain collections such as users, products, orders, payments, reviews, categories/seller applications, etc., but **this list is not authoritative**.
- Until verified, do not claim compliance based on assumptions.

## M. Security, Validation & Quality Requirements

- [ ] Zod validation is used for input/runtime validation on critical boundaries.
- [ ] React Hook Form is used for complex forms where appropriate.
- [ ] Error handling is consistent and user-safe.
- [ ] Secrets are stored in environment variables and not committed.
- [ ] Stripe webhook signatures are verified.
- [ ] Secure file access controls are enforced for digital downloads.
- [ ] Linting/type checking/testing practices are followed per stage.

## N. Deployment & Operations Requirements

- [ ] Frontend deployment configuration is prepared (production-ready build).
- [ ] Backend deployment configuration is prepared (production-ready runtime/config).
- [ ] MongoDB Atlas production configuration is documented.
- [ ] Stripe production/webhook configuration is documented.
- [ ] S3-compatible storage configuration is documented.
- [ ] Environment variable checklist for deployment is documented.
- [ ] Production smoke tests / post-deployment verification steps are documented.

## O. Stage Completion Tracking (Cross-Reference)

- [ ] Stage 01 requirements reviewed and status updated in `PROJECT_STATUS.md`
- [ ] Stage 02 requirements reviewed and status updated in `PROJECT_STATUS.md`
- [ ] Stage 03 requirements reviewed and status updated in `PROJECT_STATUS.md`
- [ ] Stage 04 requirements reviewed and status updated in `PROJECT_STATUS.md`
- [ ] Stage 05 requirements reviewed and status updated in `PROJECT_STATUS.md`
- [ ] Stage 06 requirements reviewed and status updated in `PROJECT_STATUS.md`
- [ ] Stage 07 requirements reviewed and status updated in `PROJECT_STATUS.md`
- [ ] Stage 08 requirements reviewed and status updated in `PROJECT_STATUS.md`
- [ ] Stage 09 requirements reviewed and status updated in `PROJECT_STATUS.md`
- [ ] Stage 10 requirements reviewed and status updated in `PROJECT_STATUS.md`
- [x] Stage 11 requirements reviewed and status updated in `PROJECT_STATUS.md`
- [ ] Stage 12 requirements reviewed and status updated in `PROJECT_STATUS.md`