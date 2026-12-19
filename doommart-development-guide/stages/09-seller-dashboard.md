# Stage 09 — Seller Dashboard and Financial Analytics

> **Documentation-only prompt for future implementation.** This file is an instruction for an AI coding agent. Do not execute it as part of this documentation task.

## 1. Stage Objective

Act as a senior full-stack developer specializing in marketplace seller systems and financial analytics. Implement the complete DoomMart Seller Dashboard at `/dashboard/seller` for approved, active Sellers: product/status overview, connected product submission, seller-owned product management, verified sales history, earnings analytics using the 10% commission / 90% seller net split, seller-visible reviews, and profile/store settings. All metrics must come from MongoDB aggregation over real verified records.

## 2. Why This Stage Is Necessary

- Gives approved Sellers a trusted place to monitor products, sales, earnings, and customer feedback.
- Reuses Stage 06 product management and Stage 07 verified payment/earnings data in a cohesive dashboard.
- Proves financial calculations (10% platform commission / 90% seller net) are accurate and auditable from verified successful sales only.
- Prevents pending/unapproved products and unverified payments from appearing as sales or earnings.
- Completes the seller side of the marketplace before the admin dashboard (Stage 10).

## 3. Dependencies

- Requires Stages 01-08.
- Follows `../AGENTS.md` as the single source of permanent rules.
- Uses Stage 02 dashboard shell, cards, tables, and Recharts chart components.
- Uses Stage 03 `users`, `sellerapplications`, `products`, `orders`, `payments`, and `reviews` schemas.
- Uses Stage 04 session verification, seller RBAC, and active-account checks.
- Uses Stage 06 seller product submission/management and approval workflow.
- Uses Stage 07 verified payment lifecycle and 10%/90% earnings breakdown.
- Aligns with:
  - `../segments/api/REQUIREMENTS.md`
  - `../segments/api/ROUTES.md`
  - `../segments/web/REQUIREMENTS.md`
  - `../segments/web/ROUTES.md`
  - `../segments/web/PAGES.md`
- Do not implement admin dashboard features (Stage 10), Gemini AI features (Stage 11), or payout/bank transfer automation.

## 4. Existing Project Inspection Instructions (Before Coding)

1. Inspect the repository and confirm Stages 01-08 outputs exist.
2. Read `AGENTS.md`, `PROJECT_STATUS.md`, `REQUIREMENTS_CHECKLIST.md`, this stage file, and both segment docs.
3. Inspect Stage 02 dashboard shell, sidebar, topbar, breadcrumb, cards, tables, skeletons, and Recharts usage.
4. Inspect Stage 03 schemas for seller applications, products, orders, payments, reviews, and their indexes.
5. Inspect Stage 04 seller role/active-account middleware and Stage 06 approval gating.
6. Inspect Stage 07 order/payment status literals, earnings breakdown fields, and verified-payment derivation.
7. Inspect existing seller route folders (`/dashboard/seller/analytics`, `/dashboard/seller/orders`) and avoid duplicate UIs; document legacy redirects.
8. Inspect the Stage 06 product submission flow and connect it rather than duplicating it.
9. Record ambiguities (for example estimated vs realized earnings terminology) before implementation.

## 5. Detailed Implementation Requirements

### 5.1 Seller Dashboard Layout

Base route: `/dashboard/seller`

Build a responsive layout with:
- Sidebar navigation.
- Top navigation.
- Seller profile section.
- Page title.
- Breadcrumb.
- Mobile navigation.
- Dashboard cards.
- Data tables.
- Charts.

Sidebar links: Overview, Products, Add Product, Sales, Earnings, Reviews, Profile.

Rules:
- Only approved, active Sellers may access these features.
- Pending/rejected applicants remain blocked (Stage 06 rule still applies).
- Use Stage 02 dashboard shell patterns and DoomMart theme tokens.
- UI guards complement backend authorization; backend remains authoritative.

### 5.2 Seller Overview

Route: `/dashboard/seller`

Display dynamic statistics:
- Total Products
- Approved Products
- Pending Products
- Rejected Products
- Total Sales
- Estimated Earnings
- Average Product Rating

Additional sections:
- Monthly Sales Chart
- Monthly Earnings Chart
- Best-Selling Products
- Recent Sales
- Product Approval Activity

Rules:
- Use real MongoDB aggregation; never fetch all products/orders to calculate on the client.
- All values are scoped to the authenticated Seller's own products and sales.
- Estimated earnings must be labeled clearly and derived from verified successful sales using the 90% seller net rule.
- Average rating comes from approved/moderated reviews on the seller's products.

### 5.3 Add Product

Route: `/dashboard/seller/products/add`

Connect the product submission feature from Stage 06.

Ensure:
- Category data loads dynamically.
- Upload progress is accurate.
- File validation (extension, MIME, size) is enforced.
- New products show `pending` approval status.
- Do not reimplement a duplicate product submission flow.

### 5.4 My Products

Route: `/dashboard/seller/products`

Implement:
- Product listing.
- Search.
- Status filters.
- Pagination.
- View details.
- Edit.
- Archive.
- Delete.

Rules:
- Only show products belonging to the authenticated Seller.
- Reuse Stage 06 ownership/security rules and important-edit-returns-to-pending behavior.
- Show approval status and rejection reasons.

### 5.5 Seller Sales

Route: `/dashboard/seller/sales`

Display columns:
- Order ID
- Product
- Purchase Date
- Quantity
- Gross Sale
- Commission
- Net Earnings

Rules:
- Only include successfully paid transactions.
- Implement date filtering, product filtering, pagination, and sales details.
- Commission is 10% and net earnings 90% from the verified successful sale amount.
- Pending/unapproved products cannot generate public sales entries.

### 5.6 Seller Earnings

Route: `/dashboard/seller/earnings`

Display:
- Total Gross Sales
- Platform Commission
- Estimated Net Earnings
- Earnings History
- Monthly Earnings

Calculation:
- Platform receives 10%.
- Seller receives 90%.
- Calculate from verified successful product sales only.

Rules:
- Do not implement automated bank payouts or withdrawal flows.
- Use the same auditable per-item breakdown as Stage 07 (gross, commission, net, currency, payment reference).
- Label estimates clearly; do not imply funds have been paid out.

### 5.7 Seller Reviews

Route: `/dashboard/seller/reviews`

Display reviews associated with the Seller's own products.

Implement:
- Product filtering.
- Rating filtering.
- Reviewer information.
- Product information.
- Review date.

Rules:
- Sellers cannot edit or delete customer reviews.
- Show only approved/moderated reviews from real records.
- Reviewer information must be display-safe (no private buyer data).

### 5.8 Seller Profile

Route: `/dashboard/seller/profile`

Allow permitted updates to:
- Profile image.
- Bio.
- Phone.
- Contact information.
- Store description.

Display the public seller profile and approved product listings.

Rules:
- Do not allow changes to role, account status, auth identifiers, seller ID, or protected financial fields.
- Public preview must use the same public-safe fields as `/creators/[id]` from Stage 05.

### 5.9 Backend Aggregation

Use MongoDB aggregation for:
- Total product count.
- Product status distribution.
- Total sales.
- Gross revenue.
- Platform commission.
- Net earnings.
- Average ratings.
- Monthly performance.
- Best-selling products.

Rules:
- Never fetch all orders or products to calculate these metrics on the client.
- All pipelines must filter by the authenticated seller's products and verified paid status.
- Follow Stage 03 standardized response and pagination conventions.

## 6. Frontend Requirements

- Next.js App Router + TypeScript.
- Use Stage 02 design system: dashboard shell, cards, tables, badges, dialogs, skeletons, toasts.
- Use Recharts for Monthly Sales, Monthly Earnings, and other trend charts with real data.
- React Hook Form + Zod for profile/edit forms where applicable.
- Sonner for success/error feedback.
- Responsive tables/cards and mobile navigation.
- Loading skeletons, empty states, error states, and retry actions on every data-driven screen.
- Accessible charts (labels/legends), tables, focus states, and contrast.

## 7. Backend Requirements

- Enforce `verifyToken`, `verifyActiveAccount`, and `verifySeller` on all seller dashboard routes.
- Derive seller identity from the verified session, never from request body/query.
- Scope every product, order, payment, review, and earnings query to the seller's own resources.
- Implement aggregation pipelines for overview and analytics metrics.
- Reuse Stage 06 product management APIs rather than duplicating them.
- Reuse Stage 07 paid order/payment and earnings breakdown data; do not recompute from untrusted input.
- Block unapproved products from sales/earnings calculations via verified paid status and product approval checks.
- Implement date/product filters and pagination for sales, products, and reviews.
- Implement seller profile update with whitelisted fields.

## 8. Database Requirements

Use Stage 03 collections only:

- `users` — seller profile fields; no role/status/auth changes.
- `sellerapplications` — approval state used to gate seller access (no private application details in responses).
- `products` — seller-owned products, status, ratings, sales aggregates, timestamps.
- `orders` — paid order items, price snapshots, commission/net breakdown from Stage 07.
- `payments` — verified payment status and references.
- `reviews` — approved/moderated reviews on seller's products.

Rules:
- Do not add a new business collection for analytics/charts.
- Do not accept or persist client-provided commission values.
- If derived fields are needed, compute them in aggregation or document additions to existing records.

## 9. Security Requirements

- Never accept seller identity, ownership IDs, or commission values from the frontend as authoritative.
- Block pending/rejected applicants and non-sellers from seller dashboard APIs.
- Scope every query to the authenticated Seller's own products/orders/reviews.
- Exclude unpaid/unverified transactions and unapproved products from sales/earnings.
- Prevent mass assignment of role, status, sellerId, sales, ratings, and commission fields.
- Return safe errors; log details server-side.
- Display only public-safe reviewer information.

## 10. UI/UX Requirements

- Premium, cinematic, minimal, modern, consistent, responsive, accessible.
- Clear status badges for product approval states and rejection reasons.
- Charts readable with legends/labels; empty chart states explained.
- Earnings labeled as estimated from verified sales; no payout claims.
- Empty product/sales/review states guide the seller to relevant actions.
- Confirmation dialogs for archive/delete actions.
- Responsive tables degrade to cards on mobile.

## 11. API Routes (Stage 09)

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| GET | `/api/v1/seller/dashboard/summary` | Yes | Seller | Overview statistics | MongoDB aggregation |
| GET | `/api/v1/seller/products` | Yes | Seller | Own products | Reuse Stage 06; search/filter/pagination |
| GET | `/api/v1/seller/dashboard/product-status` | Yes | Seller | Product status distribution | Aggregation |
| GET | `/api/v1/seller/sales` | Yes | Seller | Verified paid sales | Date/product filters, pagination |
| GET | `/api/v1/seller/sales/:saleId` | Yes | Seller | Sale detail | Ownership enforced |
| GET | `/api/v1/seller/earnings` | Yes | Seller | Earnings summary/history | Verified sales only; 10%/90% |
| GET | `/api/v1/seller/earnings/monthly` | Yes | Seller | Monthly earnings series | Recharts data |
| GET | `/api/v1/seller/reviews` | Yes | Seller | Reviews on own products | Product/rating filters; read-only |
| GET | `/api/v1/seller/profile` | Yes | Seller | Own seller profile | Safe fields |
| PATCH | `/api/v1/seller/profile` | Yes | Seller | Update permitted fields | Whitelisted only |

Note: Stage 06 product create/update/archive/delete and Stage 07 `/api/v1/seller/orders` remain valid; do not duplicate them.

## 12. Web Routes / Pages (Stage 09)

| Route | Access | Purpose | Key UI/Behavior Requirements |
|---|---|---|---|
| `/dashboard/seller` | Approved active Seller | Overview | Stats cards, monthly sales/earnings charts, best sellers, recent sales, approval activity |
| `/dashboard/seller/products/add` | Approved active Seller | Add product | Reuse Stage 06 submission; accurate categories/uploads/validation/pending status |
| `/dashboard/seller/products` | Approved active Seller | My products | Listing, search, status filters, pagination, view/edit/archive/delete |
| `/dashboard/seller/sales` | Approved active Seller | Sales history | Paid transactions only; date/product filters, pagination, sale details |
| `/dashboard/seller/earnings` | Approved active Seller | Earnings analytics | Gross/commission/net, history, monthly chart; no payouts |
| `/dashboard/seller/reviews` | Approved active Seller | Seller reviews | Read-only reviews on own products with product/rating filters |
| `/dashboard/seller/profile` | Approved active Seller | Profile/store | Permitted updates; public profile preview and approved listings |
| `/dashboard/seller/analytics` | Legacy | Old analytics path | Redirect to `/dashboard/seller/earnings` |
| `/dashboard/seller/orders` | Legacy | Old sales path | Redirect to `/dashboard/seller/sales` |

## 13. API Integration Requirements

- Use real APIs for every dashboard section and chart.
- Aggregation results must be computed server-side from verified records; client never fetches all orders/products to calculate.
- Pending products and unverified payments must not appear in sales/earnings.
- Earnings use Stage 07 auditable breakdown; no client-provided commission.
- Product management reuses Stage 06 endpoints and ownership rules.

## 14. Testing Requirements

Perform and record:

- [ ] Only approved, active Sellers can access seller dashboard pages/APIs.
- [ ] Pending/rejected applicants and buyers are blocked.
- [ ] Overview stats come from real MongoDB aggregation results.
- [ ] Seller sees only their own products, sales, reviews, and earnings.
- [ ] Product status distribution and best-selling products reflect real records.
- [ ] Add Product reuses Stage 06 flow with accurate categories/uploads/validation/pending status.
- [ ] Sales list only successfully paid transactions with date/product filters and pagination.
- [ ] Pending/unapproved products do not generate sales/earnings entries.
- [ ] Earnings show 10% commission / 90% net from verified sales with reconciling breakdown.
- [ ] Monthly sales/earnings charts use real aggregation data.
- [ ] Seller reviews are read-only, filtered by product/rating, and display public-safe reviewer info.
- [ ] Profile updates are whitelisted; role/status/financial fields cannot change.
- [ ] No automated payouts or bank transfer logic exists.
- [ ] Loading/empty/error/retry states and responsive layouts work.

## 15. Acceptance Criteria

1. Seller sees only their own information.
2. Financial calculations are accurate (10% commission / 90% net from verified sales).
3. All charts use real MongoDB aggregation data.
4. Pending products cannot generate public sales.
5. Sales only reflect verified payments.
6. Unauthorized Seller access is blocked.
7. Product management reuses Stage 06 without duplication.
8. Sellers cannot edit or delete customer reviews.
9. No payout automation or later-stage features were implemented.
10. No new business collection was silently introduced.

## 16. Documentation Update Instructions

After implementation (future), update:

- `../PROJECT_STATUS.md` — Stage 09 status, summary, tests, issues.
- `../REQUIREMENTS_CHECKLIST.md` — seller dashboard/analytics/financial items.
- `../segments/api/REQUIREMENTS.md` — Stage 09 API requirements.
- `../segments/api/ROUTES.md` — seller dashboard/sales/earnings/reviews/profile routes.
- `../segments/web/REQUIREMENTS.md` — Stage 09 frontend requirements.
- `../segments/web/ROUTES.md` and `../segments/web/PAGES.md` — canonical seller dashboard routes and legacy redirects.
- Stage 03 schema notes if any aggregation-derived fields are clarified (no new collection).

## 17. Expected Completion Report

Provide a report containing:

- Stage: `09 - Seller Dashboard and Financial Analytics`
- Status: Completed / Blocked / Partially Completed
- Files created/modified (paths)
- Seller dashboard layout summary
- Aggregation pipelines/metrics summary
- Sales/earnings calculation and reconciliation summary (10%/90%)
- Chart data sources
- Product management reuse notes (Stage 06)
- Review visibility and read-only enforcement summary
- Profile whitelist summary
- Ownership/security checks performed
- Tests performed with results
- Outstanding issues/assumptions (estimated earnings terminology, legacy redirects)
- Confirmation that no admin dashboard, AI features, or payout automation was implemented
