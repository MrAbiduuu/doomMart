# Stage 10 — Admin Dashboard and Platform Management

> **Documentation-only prompt for future implementation.** This file is an instruction for an AI coding agent. Do not execute it as part of this documentation task.

## 1. Stage Objective

Act as a senior full-stack engineer specializing in administrative systems and application security. Implement the complete DoomMart Admin Dashboard at `/dashboard/admin` for authenticated, active Admins: platform overview with real aggregation metrics and charts, user management with safe role/status changes, seller application review, product moderation, order and payment oversight, review moderation, and auditable administrative actions. Every action must be validated and enforced on the backend.

## 2. Why This Stage Is Necessary

- Gives Admins trusted tools to operate and moderate the marketplace.
- Completes the three-role dashboard set after Buyer (Stage 08) and Seller (Stage 09) dashboards.
- Enforces critical security rules: exactly three roles, protection of the last active Admin, safe role transitions, and no unauthorized payment status manipulation.
- Makes moderation decisions auditable with recorded reasons, timestamps, and actor identity.
- Proves all platform metrics come from real MongoDB aggregation, not hardcoded values.

## 3. Dependencies

- Requires Stages 01-09.
- Follows `../AGENTS.md` as the single source of permanent rules.
- Uses Stage 02 dashboard shell, tables, charts, dialogs, and search/filter components.
- Uses Stage 03 `users`, `sellerapplications`, `products`, `orders`, `payments`, and `reviews` schemas.
- Uses Stage 04 RBAC, last-active-admin protection, and safe role-change logic.
- Reuses Stage 06 admin application/product APIs and Stage 07 payment audit records.
- Aligns with:
  - `../segments/api/REQUIREMENTS.md`
  - `../segments/api/ROUTES.md`
  - `../segments/web/REQUIREMENTS.md`
  - `../segments/web/ROUTES.md`
  - `../segments/web/PAGES.md`
- Do not implement Gemini AI features (Stage 11) or final testing/security audit/deployment (Stage 12).

## 4. Existing Project Inspection Instructions (Before Coding)

1. Inspect the repository and confirm Stages 01-09 outputs exist.
2. Read `AGENTS.md`, `PROJECT_STATUS.md`, `REQUIREMENTS_CHECKLIST.md`, this stage file, and both segment docs.
3. Inspect Stage 02 dashboard shell, tables, Recharts charts, confirmation dialogs, and search/filter patterns.
4. Inspect Stage 03 schemas for users, seller applications, products, orders, payments, reviews, and available audit fields/indexes.
5. Inspect Stage 04 role-change safeguards and last-active-admin protection; reuse them rather than reimplementing.
6. Inspect Stage 06 admin application/product moderation APIs and Stage 07 payment/order records.
7. Inspect existing admin route folders (`/dashboard/admin/seller-applications`, `/admin/audit`) and avoid duplicate UIs; document legacy redirects.
8. Record ambiguities (for example audit storage location and review moderation fields) before implementation.

## 5. Detailed Implementation Requirements

### 5.1 Admin Dashboard Layout

Base route: `/dashboard/admin`

Build:
- Responsive sidebar.
- Top navigation.
- Admin profile section.
- Dashboard overview.
- Page headings.
- Breadcrumbs.
- Tables.
- Charts.
- Confirmation dialogs.
- Search and filtering controls.

Sidebar links: Overview, Users, Seller Applications, Products, Orders, Payments, Reviews, Audit (if logging exists).

Rules:
- Only authenticated, active Admins may access these features.
- UI guards complement backend RBAC; backend is authoritative.
- Use Stage 02 dashboard shell and DoomMart theme tokens.

### 5.2 Admin Overview

Route: `/dashboard/admin`

Display:
- Total Users
- Total Sellers
- Total Buyers
- Total Products
- Pending Product Approvals
- Total Orders
- Verified Gross Revenue

Charts:
- Monthly Sales
- Monthly Revenue
- User Registration Statistics
- Product Category Distribution

Rules:
- Use real MongoDB aggregation for every metric and chart series.
- Verified Gross Revenue must come from verified successful payments only.
- No hardcoded counters or client-side full-collection calculations.

### 5.3 User Management

Route: `/dashboard/admin/users`

Table columns:
- Name
- Email
- Role
- Account Status
- Registration Date

Actions:
- View Details
- Change Role
- Block
- Unblock

Requirements:
- Exactly three roles: buyer, seller, admin.
- Prevent accidental demotion or removal of the only active Admin.
- Blocked users cannot perform authenticated activities.
- Record important administrative actions.
- Validate role transitions on the backend.

Rules:
- Derive admin actor from verified session, never from request body.
- Never trust client-provided role/status values as authoritative; validate allowed transitions.
- Blocking a user must invalidate or reject active authenticated activity consistently with Stage 04.

### 5.4 Seller Applications

Canonical route: `/dashboard/admin/sellers`

Display:
- Applicant
- Store Name
- Store Description
- Application Date
- Application Status

Actions:
- View Details
- Approve
- Reject

Rules:
- Rejection requires a reason.
- Approval must update the user's role to Seller through trusted backend logic (Stage 04/06).
- Reuse Stage 06 admin application APIs.
- Legacy `/dashboard/admin/seller-applications` redirects to `/dashboard/admin/sellers`.

### 5.5 Product Management

Route: `/dashboard/admin/products`

Display all products: Pending, Approved, Rejected, Archived.

Table columns:
- Product Name
- Seller
- Category
- Price
- Status
- Submission Date

Actions:
- View
- Approve
- Reject
- Archive
- Delete

Rules:
- Rejection requires a reason.
- Maintain a reliable approval history (decision, actor, timestamp, reason, status change).
- Admins must not mutate sales, ratings, ownership, or commission fields.
- Reuse Stage 06 admin product APIs where available.

### 5.6 Order Management

Route: `/dashboard/admin/orders`

Display:
- Order ID
- Buyer
- Purchased Products
- Total Amount
- Payment Status
- Order Status
- Order Date

Implement:
- Search by Order ID.
- Search by Buyer Email.
- Status filtering.
- Pagination.
- Order details.
- Transaction details.

Rules:
- Admins must never manually mark unverified orders as paid.
- Payment status comes from verified `payments` records only.
- Use Stage 07 order/payment status literals; do not redefine them.

### 5.7 Payment Management

Route: `/dashboard/admin/payments`

Display:
- Transaction ID
- Order ID
- Buyer
- Payment Gateway
- Amount
- Payment Status
- Validation Date

Implement:
- Transaction ID search.
- Status filtering.
- Payment details.
- Stripe validation information (safe metadata only).

Rules:
- Never expose sensitive payment credentials or confidential card data.
- Do not display Stripe secret keys or raw webhook secrets.
- Payments are read-only for Admins in this stage.

### 5.8 Review Management

Route: `/dashboard/admin/reviews`

Display:
- Reviewer Name
- Product Name
- Rating
- Comment
- Review Date

Actions:
- View Review
- Remove Review

Rules:
- Require a moderation reason.
- Record moderation history (actor, timestamp, reason, status change).
- Removing a review must not mutate product rating aggregates through client input; recompute server-side if the design requires it.

### 5.9 Administrative Security

- Protect every Admin endpoint with backend RBAC.
- Verify roles on the backend, not only in UI.
- Prevent privilege escalation and mass assignment.
- Protect the only active Admin from demotion/blocking/role change.
- Validate every administrative action with Zod.
- Record relevant audit information (actor, action, target, timestamp, reason where applicable).
- Prevent Admin APIs from leaking sensitive information (secrets, private storage identifiers, card data, private application notes beyond what is needed for review).

### 5.10 Backend Aggregation and Indexes

Use MongoDB aggregation for all dashboard metrics and analytics:
- Platform counts (users/sellers/buyers/products/orders).
- Pending product approvals.
- Verified gross revenue.
- Monthly sales and revenue.
- User registration statistics.
- Product category distribution.

Optimize database queries with suitable indexes on fields used for filtering/searching (role, status, createdAt, order status, payment status, application status, product category, review product/rating).

## 6. Frontend Requirements

- Next.js App Router + TypeScript.
- Use Stage 02 design system: dashboard shell, data tables, badges, dialogs, inputs, skeletons, Sonner toasts.
- Use Recharts for platform charts with real aggregation data.
- Search and filter controls on all management tables.
- Confirmation dialogs for role changes, blocking, approval/rejection, archive/delete, and review removal.
- Responsive tables/cards and mobile navigation.
- Loading skeletons, empty states, error states, and retry actions on every data-driven screen.
- Accessible tables, dialogs, form labels, focus states, and chart legends.

## 7. Backend Requirements

- Enforce `verifyToken`, `verifyActiveAccount`, and `verifyAdmin` on all Admin routes.
- Derive admin actor identity from verified session; never from request body.
- Validate all body/query/params with Zod schemas.
- Enforce exactly three roles and validated role transitions.
- Protect the last active Admin from demotion/deactivation/role change server-side.
- Reuse Stage 04 role-change and Stage 06 moderation logic rather than duplicating it.
- Implement admin overview aggregation and all chart series server-side.
- Implement user list/detail/role/block/unblock with audit records.
- Implement seller application decision APIs with required rejection reason and recorded decision/timestamp/status.
- Implement product moderation (approve/reject/archive/delete) with reliable approval history and required rejection reason.
- Implement order/payment lookup with search/filter/pagination and verified payment status only; no manual paid marking.
- Implement review list/detail/remove with moderation reason and history.
- Expose admin action audit log endpoint where audit storage exists; document the storage mechanism without adding an unapproved business collection.

## 8. Database Requirements

Use Stage 03 collections only:

- `users` — role, account status, registration date, profile fields.
- `sellerapplications` — applicant, store details, status, admin decision/reason/timestamp.
- `products` — status, seller/category/price, approval history fields where documented.
- `orders` — buyer, items, totals, order status, dates.
- `payments` — verified status, Stripe references, amounts, validation date.
- `reviews` — reviewer, product, rating, comment, moderation status/reason/history.

Rules:
- Do not add a new business collection for audit logs unless the original assignment explicitly requires it; embed audit records in existing records or use a documented existing mechanism and flag the ambiguity.
- Do not expose private storage identifiers or confidential card data in Admin responses.
- Add/verify indexes for common admin query paths; document them in Stage 03 schema notes.

## 9. Security Requirements

- Never trust client-provided role, status, actor identity, or payment status.
- Validate and constrain every admin action server-side.
- Protect the only active Admin from demotion/blocking.
- Prevent privilege escalation and mass assignment of protected fields.
- Block blocked users from authenticated activities consistently with Stage 04.
- Require rejection/moderation reasons where specified.
- Record audit information for sensitive actions.
- Return safe errors; log detailed errors server-side.
- Never expose secrets, card data, or private storage credentials.

## 10. UI/UX Requirements

- Premium, cinematic, minimal, modern, consistent, responsive, accessible.
- Tables support search, filters, pagination, and clear status badges.
- Confirmation dialogs explain consequences of role/block/delete/moderation actions.
- Charts have labels, legends, and understandable empty states.
- Moderation reasons are visible where appropriate.
- Audit history is readable and scoped to the selected record.
- No sensitive payment or credential data displayed.

## 11. API Routes (Stage 10)

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| GET | `/api/v1/admin/dashboard/summary` | Yes | Admin | Platform overview | Aggregation; verified revenue only |
| GET | `/api/v1/admin/dashboard/charts` | Yes | Admin | Chart series | Sales/revenue/registration/category |
| GET | `/api/v1/admin/users` | Yes | Admin | User list | Search/filter/pagination |
| GET | `/api/v1/admin/users/:userId` | Yes | Admin | User detail | Safe fields |
| PATCH | `/api/v1/admin/users/:userId/role` | Yes | Admin | Change role | Validated transitions; last-admin protection |
| PATCH | `/api/v1/admin/users/:userId/block` | Yes | Admin | Block user | Audited; blocks authenticated activity |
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
| GET | `/api/v1/admin/orders/:orderId/payment` | Yes | Admin | Transaction detail | From verified payment record |
| GET | `/api/v1/admin/payments` | Yes | Admin | Payment list | Transaction ID search/status filter |
| GET | `/api/v1/admin/payments/:paymentId` | Yes | Admin | Payment detail | Safe Stripe validation metadata only |
| GET | `/api/v1/admin/reviews` | Yes | Admin | Review list | Product/rating/status filters |
| GET | `/api/v1/admin/reviews/:reviewId` | Yes | Admin | Review detail | Moderation history |
| DELETE | `/api/v1/admin/reviews/:reviewId` | Yes | Admin | Remove review | Moderation reason required |
| GET | `/api/v1/admin/audit-actions` | Yes | Admin | Audit log | If audit storage exists; documented mechanism |

## 12. Web Routes / Pages (Stage 10)

| Route | Access | Purpose | Key UI/Behavior Requirements |
|---|---|---|---|
| `/dashboard/admin` | Authenticated active Admin | Overview | Aggregated metrics and charts |
| `/dashboard/admin/users` | Authenticated active Admin | User management | Table, search/filter, role/block/unblock actions |
| `/dashboard/admin/sellers` | Authenticated active Admin | Seller applications | Canonical review queue; approve/reject with reason |
| `/dashboard/admin/products` | Authenticated active Admin | Product moderation | Status filters, approve/reject/archive/delete, history |
| `/dashboard/admin/orders` | Authenticated active Admin | Order management | ID/email search, status filter, pagination, details |
| `/dashboard/admin/payments` | Authenticated active Admin | Payment management | Transaction search, status filter, safe details |
| `/dashboard/admin/reviews` | Authenticated active Admin | Review moderation | List/detail/remove with reason; read-safe info |
| `/dashboard/admin/audit` | Authenticated active Admin | Audit log | If audit storage exists; actor/action/time filters |
| `/dashboard/admin/seller-applications` | Legacy | Old application path | Redirect to `/dashboard/admin/sellers` |

## 13. API Integration Requirements

- Use real APIs for every dashboard section, table, and chart.
- All metrics/charts come from server-side MongoDB aggregation.
- Every admin action goes through a backend endpoint with RBAC and validation.
- No manual payment status manipulation; payment data is read-only.
- Moderation/role/block decisions record audit information with reason/timestamp/actor.
- No secrets, card data, or private storage identifiers in Admin responses.

## 14. Testing Requirements

Perform and record:

- [ ] Only authenticated active Admins can access Admin pages/APIs.
- [ ] Buyers, Sellers, guests, pending/rejected applicants are blocked.
- [ ] Exactly three roles are enforced; invalid role transitions are rejected.
- [ ] The only active Admin cannot be demoted, blocked, or removed.
- [ ] Blocked users cannot perform authenticated activities.
- [ ] User role/block/unblock actions are audited.
- [ ] Seller approval updates role via trusted backend logic; rejection requires reason.
- [ ] Product approve/reject/archive/delete require reason where specified and record approval history.
- [ ] Order search (ID/email), status filter, and pagination work.
- [ ] Admins cannot manually mark unverified orders as paid.
- [ ] Payment search/details expose only safe Stripe validation metadata.
- [ ] Review removal requires moderation reason and records history.
- [ ] All metrics/charts come from real aggregation; no fake data.
- [ ] Audit log works if storage exists; mechanism documented.
- [ ] No sensitive credentials/card data/private identifiers are exposed.
- [ ] Loading/empty/error/retry states and responsive layouts work.

## 15. Acceptance Criteria

1. Every Admin action works through the backend.
2. All data comes from actual MongoDB records via aggregation.
3. Unauthorized users never access Admin resources.
4. Exactly three roles are enforced and the last active Admin is protected.
5. Role/block/moderation decisions are validated, audited, and require reasons where specified.
6. Pending products and unverified payments are not treated as successful sales/revenue.
7. No sensitive payment credentials or private storage identifiers are exposed.
8. No Gemini AI features or Stage 12 deployment work were implemented.
9. No new business collection was silently introduced.

## 16. Documentation Update Instructions

After implementation (future), update:

- `../PROJECT_STATUS.md` — Stage 10 status, summary, tests, issues.
- `../REQUIREMENTS_CHECKLIST.md` — admin dashboard/security/audit items.
- `../segments/api/REQUIREMENTS.md` — Stage 10 API requirements.
- `../segments/api/ROUTES.md` — admin overview/user/application/product/order/payment/review/audit routes.
- `../segments/web/REQUIREMENTS.md` — Stage 10 frontend requirements.
- `../segments/web/ROUTES.md` and `../segments/web/PAGES.md` — canonical admin routes and legacy redirect.
- Stage 03 schema/index notes if audit fields or indexes are added/clarified; flag the audit-collection ambiguity.

## 17. Expected Completion Report

Provide a report containing:

- Stage: `10 - Admin Dashboard and Platform Management`
- Status: Completed / Blocked / Partially Completed
- Files created/modified (paths)
- Admin dashboard layout summary
- Aggregation metrics/chart data sources
- User role/block/unblock safeguards and last-admin protection
- Seller application and product moderation summary with reasons/history
- Order/payment oversight and no-manual-paid confirmation
- Review moderation summary
- Audit storage mechanism and any ambiguity flagged
- Security checks performed
- Tests performed with results
- Outstanding issues/assumptions
- Confirmation that no AI features or deployment work was implemented
