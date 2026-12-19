# Stage 08 — Buyer Dashboard

> **Documentation-only prompt for future implementation.** This file is an instruction for an AI coding agent. Do not execute it as part of this documentation task.

## 1. Stage Objective

Act as a senior Next.js and Express.js developer. Implement the complete DoomMart Buyer Dashboard at `/dashboard/buyer`, including buyer-scoped overview statistics, purchase history, order/transaction details, review management, profile settings, and secure purchased-product downloads. All data and actions must be derived from authenticated buyer identity and real MongoDB records.

## 2. Why This Stage Is Necessary

- Gives buyers a trusted place to see purchases, payments, reviews, and downloads.
- Enforces ownership boundaries after Stage 07 introduced real paid orders and download authorization.
- Proves dashboard statistics come from actual database records via aggregation, not hardcoded values.
- Enables eligible buyers to leave verified product reviews while preventing duplicates and self-reviews.
- Completes the buyer side of the marketplace before seller/admin dashboards are built.

## 3. Dependencies

- Requires Stages 01-07.
- Follows `../AGENTS.md` as the single source of permanent rules.
- Uses Stage 02 dashboard shell/layout components and Stage 04 session/RBAC.
- Uses Stage 03 `users`, `orders`, `payments`, `reviews`, and `products` schemas.
- Uses Stage 07 paid order/payment status and download authorization flow.
- Aligns with:
  - `../segments/api/REQUIREMENTS.md`
  - `../segments/api/ROUTES.md`
  - `../segments/web/REQUIREMENTS.md`
  - `../segments/web/ROUTES.md`
  - `../segments/web/PAGES.md`
- Do not implement seller analytics (Stage 09), admin dashboard (Stage 10), or AI features (Stage 11).

## 4. Existing Project Inspection Instructions (Before Coding)

1. Inspect the repository and confirm Stages 01-07 outputs exist.
2. Read `AGENTS.md`, `PROJECT_STATUS.md`, `REQUIREMENTS_CHECKLIST.md`, this stage file, and both segment docs.
3. Inspect Stage 02 dashboard shell, sidebar, topbar, breadcrumb, and responsive navigation components.
4. Inspect Stage 03 schemas for `users`, `orders`, `payments`, `reviews`, and `products`, including moderation fields and indexes.
5. Inspect Stage 04 buyer role/active-account checks.
6. Inspect Stage 07 order/payment status literals, download-link endpoint, and any download activity recording mechanism.
7. Inspect existing buyer route folders; avoid duplicate dynamic segments and document legacy redirects.
8. Record ambiguities (for example download-activity logging availability) before implementation.

## 5. Detailed Implementation Requirements

### 5.1 Dashboard Layout

Base route: `/dashboard/buyer`

Create a responsive Buyer Dashboard with:
- Sidebar navigation.
- Top navigation.
- User profile section.
- Page title.
- Breadcrumb.
- Responsive mobile navigation.
- Consistent DoomMart theme.

Rules:
- Only authenticated, active Buyers can access Buyer-specific functionality.
- Sidebar links: Overview, Purchases, Reviews, Downloads, Profile.
- Role-aware guards must complement backend authorization; backend remains authoritative.
- Use Stage 02 dashboard shell patterns.

### 5.2 Buyer Overview

Route: `/dashboard/buyer`

Display dynamic statistics:
- Total Purchases
- Total Amount Spent
- Number of Downloadable Products
- Total Reviews

Additional sections:
- Recent Purchases
- Recently Accessed Downloads
- Quick Links
- Recent Activity

Rules:
- All information belongs only to the authenticated Buyer.
- Statistics must come from MongoDB aggregation over actual records.
- Recent activity may be derived from orders, payments, reviews, and download activity records where supported.
- Do not use fake counters or static placeholder data.

### 5.3 My Purchases

Canonical route: `/dashboard/buyer/purchases`

Create a paginated purchase table with columns:
- Order ID
- Purchase Date
- Purchased Products
- Total Amount
- Payment Status
- Order Status
- Actions

Implement:
- Order details
- Transaction details
- Product information
- Purchase filtering
- Pagination

Rules:
- Prevent access to other Buyers’ orders.
- Use order snapshots for price/product information when available.
- Payment details must come from verified `payments` records.
- Legacy `/dashboard/buyer/orders` and `/dashboard/buyer/orders/[orderId]` should redirect to canonical purchase routes.

### 5.4 My Reviews

Route: `/dashboard/buyer/reviews`

Implement:
- Display own reviews.
- Create reviews.
- Update reviews.
- Delete reviews.
- Filter reviews.
- Link reviews to products.

Eligibility:
- Buyer must have successfully purchased the product.
- One review per purchased product.
- Sellers cannot review their own products.
- Duplicate reviews must be prevented by backend constraints.

Rules:
- Only paid/verified purchases qualify.
- Ownership is enforced on every review update/delete.
- New reviews follow Stage 03 moderation model; display moderation status where applicable.
- Public product review display must continue to show only approved/moderated reviews from Stage 05.

### 5.5 Buyer Profile

Route: `/dashboard/buyer/profile`

Display:
- Name
- Email
- Profile Image
- Phone
- Bio

Allow updates only to permitted profile fields.

Do not allow changes to:
- Role
- Account status
- Authentication identifiers
- Ownership references

### 5.6 Digital Downloads

Implement a secure purchased-products/download area at `/dashboard/buyer/downloads`.

Requirements:
- Display products purchased by the authenticated Buyer.
- Display purchase information.
- Provide authorized download actions.
- Show relevant product update information where supported.
- Prevent access to unpaid or unowned products.
- Generate short-lived download URLs through Express from Stage 07.

Rules:
- Never expose storage credentials or permanent private file links.
- Download list must be derived from paid orders owned by the buyer.
- Use download activity records where available; otherwise document the fallback and do not invent a new collection.

### 5.7 Backend APIs

Create or complete:
- Buyer overview API.
- Purchase history API.
- Order details API.
- Transaction details API.
- Review management API.
- Profile API.
- Download list/authorization API.
- Recent activity API where needed for overview.

Use MongoDB aggregation for statistics.

## 6. Frontend Requirements

- Next.js App Router + TypeScript.
- Use Stage 02 design system components and dashboard shell.
- Responsive tables/cards for purchases, reviews, and downloads.
- React Hook Form + Zod for profile and review forms.
- Sonner for success/error notifications.
- Confirmation dialogs for review deletion and destructive actions.
- Breadcrumb and page title on every dashboard page.
- Loading skeletons, empty states, error states, and retry actions.
- Accessible navigation, labels, focus states, and contrast.

## 7. Backend Requirements

- Enforce `verifyToken`, `verifyActiveAccount`, and `verifyBuyer` on all buyer routes.
- Derive `buyerId` only from verified session data.
- Scoping every query by authenticated buyer ID.
- Implement aggregation pipelines for overview statistics:
  - Paid order count
  - Sum of paid order totals
  - Distinct downloadable products from paid orders
  - Buyer review count
- Implement purchase history with pagination/filtering.
- Implement order and payment detail lookups with ownership checks.
- Implement review create/update/delete with purchase eligibility and duplicate prevention.
- Implement profile update with whitelisted fields.
- Implement download list and use Stage 07 short-lived URL generation.
- Return standardized Stage 03 responses and errors.

## 8. Database Requirements

Use Stage 03 collections only:

- `users` — profile fields; no role/status/auth changes here.
- `orders` — buyer-scoped purchase history and purchased item snapshots.
- `payments` — transaction details and verified payment status.
- `reviews` — buyer reviews with product ref, rating, comment, moderation, timestamps.
- `products` — product info for reviews/downloads; no private storage identifiers in public responses.

Rules:
- Add a unique constraint/index on `reviews.buyerId + reviews.productId` to enforce one review per purchased product.
- Do not add a new business collection for downloads/activity without verification.
- Use existing download activity records if Stage 07 implemented them; otherwise derive “Recently Accessed Downloads” from documented available data and flag the limitation.

## 9. Security Requirements

- Never trust client-provided buyer IDs.
- Enforce ownership on every order, payment, review, and download request.
- Block unpaid/unowned download access.
- Block sellers from reviewing own products.
- Prevent duplicate reviews server-side.
- Prevent mass assignment of role, status, buyerId, sellerId, product ownership, and ratings aggregates.
- Never expose private storage identifiers or permanent download URLs.
- Return safe errors; log details server-side.

## 10. UI/UX Requirements

- Premium, cinematic, minimal, modern, consistent, responsive, accessible.
- Dashboard stats cards readable and clearly labeled.
- Empty purchase state directs buyers to marketplace.
- Empty review state directs buyers to purchased products.
- Download error state explains authorization/payment issues safely.
- Responsive tables degrade to cards on mobile.
- Confirmation before deleting reviews.

## 11. API Routes (Stage 08)

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| GET | `/api/v1/buyer/dashboard/summary` | Yes | Buyer | Overview statistics | MongoDB aggregation |
| GET | `/api/v1/buyer/purchases` | Yes | Buyer | Purchase history | Filter + pagination |
| GET | `/api/v1/buyer/purchases/:orderId` | Yes | Buyer | Order detail | Ownership enforced |
| GET | `/api/v1/buyer/purchases/:orderId/payment` | Yes | Buyer | Transaction details | From verified payment record |
| GET | `/api/v1/buyer/reviews` | Yes | Buyer | Own reviews | Filter/pagination |
| POST | `/api/v1/buyer/reviews` | Yes | Buyer | Create review | Purchase eligibility required |
| PATCH | `/api/v1/buyer/reviews/:reviewId` | Yes | Buyer | Update own review | Ownership enforced |
| DELETE | `/api/v1/buyer/reviews/:reviewId` | Yes | Buyer | Delete own review | Confirmation and ownership |
| GET | `/api/v1/buyer/profile` | Yes | Buyer | Profile data | Safe fields only |
| PATCH | `/api/v1/buyer/profile` | Yes | Buyer | Update profile | Whitelisted fields only |
| GET | `/api/v1/buyer/downloads` | Yes | Buyer | Purchased downloadable products | Paid orders only |
| POST | `/api/v1/downloads/:productId/link` | Yes | Buyer | Short-lived download URL | Reuse Stage 07 |
| GET | `/api/v1/buyer/activity` | Yes | Buyer | Recent activity | Derived from existing records |

## 12. Web Routes / Pages (Stage 08)

| Route | Access | Purpose | Key UI/Behavior Requirements |
|---|---|---|---|
| `/dashboard/buyer` | Authenticated active Buyer | Overview | Stats cards, recent purchases/downloads, quick links, recent activity |
| `/dashboard/buyer/purchases` | Authenticated active Buyer | Purchase history | Paginated table, filters, actions |
| `/dashboard/buyer/purchases/[orderId]` | Authenticated active Buyer | Order/transaction details | Own order only; product/payment info |
| `/dashboard/buyer/reviews` | Authenticated active Buyer | Review management | Create/update/delete/filter own reviews |
| `/dashboard/buyer/downloads` | Authenticated active Buyer | Secure downloads | Paid owned products only; short-lived links |
| `/dashboard/buyer/profile` | Authenticated active Buyer | Profile settings | Permitted fields only |
| `/dashboard/buyer/orders` | Legacy | Old purchase path | Redirect to `/dashboard/buyer/purchases` |
| `/dashboard/buyer/orders/[orderId]` | Legacy | Old order path | Redirect to `/dashboard/buyer/purchases/[orderId]` |

## 13. API Integration Requirements

- Use real APIs for all dashboard data.
- All frontend data must come from buyer-scoped backend endpoints.
- No hardcoded stats, purchases, reviews, or downloads.
- Review eligibility and download authorization are enforced by Express.
- Aggregation results follow Stage 03 response conventions.

## 14. Testing Requirements

Perform and record:

- [ ] Only authenticated active Buyers can access buyer dashboard pages/APIs.
- [ ] Stats come from actual MongoDB aggregation results.
- [ ] Buyer A cannot see Buyer B’s orders, payments, reviews, or downloads.
- [ ] Purchase table pagination/filtering works.
- [ ] Order and transaction details show correct verified data.
- [ ] Eligible buyers can create reviews for purchased products.
- [ ] Buyers cannot review unpaid/unpurchased products.
- [ ] Duplicate reviews are blocked by backend constraint.
- [ ] Sellers cannot review their own products.
- [ ] Buyers can update/delete only their own reviews.
- [ ] Profile update cannot change role/status/auth identifiers.
- [ ] Downloads list shows only paid owned products.
- [ ] Download URLs are short-lived and backend-authorized.
- [ ] Loading/empty/error/retry states work.
- [ ] Responsive checks pass for tables/cards/navigation.

## 15. Acceptance Criteria

1. All Buyer data is scoped to the authenticated user.
2. Every download is authorized on the backend.
3. Dashboard statistics come from actual database records via aggregation.
4. Buyer overview, purchases, reviews, profile, and downloads are complete.
5. Review eligibility and duplicate constraints are enforced server-side.
6. No private storage identifiers or permanent links are exposed.
7. Legacy order routes redirect to canonical purchase routes.
8. No seller/admin dashboard or AI features were implemented.

## 16. Documentation Update Instructions

After implementation (future), update:

- `../PROJECT_STATUS.md` — Stage 08 status, summary, tests, issues.
- `../REQUIREMENTS_CHECKLIST.md` — buyer dashboard/review/download/profile items.
- `../segments/api/REQUIREMENTS.md` — Stage 08 API requirements.
- `../segments/api/ROUTES.md` — buyer dashboard routes.
- `../segments/web/REQUIREMENTS.md` — Stage 08 frontend requirements.
- `../segments/web/ROUTES.md` and `../segments/web/PAGES.md` — canonical and legacy buyer dashboard routes.
- Stage 03 review index notes if the unique buyer/product review constraint is added.

## 17. Expected Completion Report

Provide a report containing:

- Stage: `08 - Buyer Dashboard`
- Status: Completed / Blocked / Partially Completed
- Files created/modified (paths)
- Buyer dashboard layout summary
- Aggregation pipelines/statistics summary
- Purchase/order/transaction API summary
- Review eligibility and duplicate prevention summary
- Profile whitelist summary
- Download authorization/list summary
- Data-scoping/security checks performed
- Tests performed with results
- Outstanding issues/assumptions (download activity, moderation)
- Confirmation that no seller/admin dashboard or AI features were implemented
