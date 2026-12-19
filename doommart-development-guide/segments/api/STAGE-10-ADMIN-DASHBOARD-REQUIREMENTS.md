# Stage 10 Requirements — Admin Dashboard & Platform Management (API Segment)

> Documentation-only. No application code should be created by this document.

## Source

- Stage prompt: `../../stages/10-admin-dashboard.md`
- Global rules: `../../AGENTS.md`

## Scope

Implement Admin-only APIs for platform overview aggregation, user management with safe role/status changes, seller application review, product/order/payment/review moderation, and audit logging of sensitive actions.

## API Requirements (Stage 10)

### Access & Security
- [ ] Enforce verifyToken, verifyActiveAccount, verifyAdmin on all admin routes.
- [ ] Derive admin actor from verified session; never from request body.
- [ ] Exactly three roles; validate role transitions on the backend.
- [ ] Protect the only active Admin from demotion/blocking/role change.
- [ ] Blocked users cannot perform authenticated activities.
- [ ] Validate every administrative action with Zod; prevent mass assignment.
- [ ] Record audit info (actor, action, target, timestamp, reason where applicable).
- [ ] Never expose secrets, card data, or private storage identifiers.

### Overview & Aggregation
- [ ] Aggregation for users/sellers/buyers/products/pending approvals/orders/verified gross revenue.
- [ ] Aggregation for monthly sales/revenue, registration stats, category distribution.
- [ ] Verified revenue from successful payments only.
- [ ] Document/verify indexes for admin query paths.

### Management & Moderation
- [ ] User list/detail/role/block/unblock with audited actions.
- [ ] Seller approve/reject with required reason and backend role change.
- [ ] Product list/detail/approve/reject/archive/delete with approval history and required rejection reason.
- [ ] Order list/detail with ID/email search, status filter, pagination; no manual paid marking.
- [ ] Payment list/detail with safe Stripe validation metadata only.
- [ ] Review list/detail/remove with moderation reason and history.

## API Routes (Stage 10)

| Method | Route | Auth | Role | Purpose |
|---|---|---|---|---|
| GET | `/api/v1/admin/dashboard/summary` | Yes | Admin | Platform overview |
| GET | `/api/v1/admin/dashboard/charts` | Yes | Admin | Chart series |
| GET | `/api/v1/admin/users` | Yes | Admin | User list |
| GET | `/api/v1/admin/users/:userId` | Yes | Admin | User detail |
| PATCH | `/api/v1/admin/users/:userId/role` | Yes | Admin | Change role |
| PATCH | `/api/v1/admin/users/:userId/block` | Yes | Admin | Block user |
| PATCH | `/api/v1/admin/users/:userId/unblock` | Yes | Admin | Unblock user |
| GET | `/api/v1/admin/seller-applications` | Yes | Admin | Application list |
| GET | `/api/v1/admin/seller-applications/:applicationId` | Yes | Admin | Application detail |
| PATCH | `/api/v1/admin/seller-applications/:applicationId/approve` | Yes | Admin | Approve + role change |
| PATCH | `/api/v1/admin/seller-applications/:applicationId/reject` | Yes | Admin | Reject + reason |
| GET | `/api/v1/admin/products` | Yes | Admin | Product list |
| GET | `/api/v1/admin/products/:productId` | Yes | Admin | Product detail |
| PATCH | `/api/v1/admin/products/:productId/status` | Yes | Admin | Moderate status |
| PATCH | `/api/v1/admin/products/:productId/archive` | Yes | Admin | Archive product |
| DELETE | `/api/v1/admin/products/:productId` | Yes | Admin | Delete product |
| GET | `/api/v1/admin/orders` | Yes | Admin | Order list/search |
| GET | `/api/v1/admin/orders/:orderId` | Yes | Admin | Order detail |
| GET | `/api/v1/admin/orders/:orderId/payment` | Yes | Admin | Transaction detail |
| GET | `/api/v1/admin/payments` | Yes | Admin | Payment list |
| GET | `/api/v1/admin/payments/:paymentId` | Yes | Admin | Payment detail |
| GET | `/api/v1/admin/reviews` | Yes | Admin | Review list |
| GET | `/api/v1/admin/reviews/:reviewId` | Yes | Admin | Review detail |
| DELETE | `/api/v1/admin/reviews/:reviewId` | Yes | Admin | Remove review + reason |
| GET | `/api/v1/admin/audit-actions` | Yes | Admin | Audit log (if storage exists) |

Reuse Stage 04 role-change safeguards, Stage 06 moderation APIs, and Stage 07 payment records.

## Explicit Non-Goals

- No Gemini AI features (Stage 11).
- No testing/security audit/deployment work (Stage 12).
- No manual payment marking or payout automation.
- No new business collections without verification; flag audit storage ambiguity.
