# Stage 09 Requirements — Seller Dashboard & Financial Analytics (API Segment)

> Documentation-only. No application code should be created by this document.

## Source

- Stage prompt: `../../stages/09-seller-dashboard.md`
- Global rules: `../../AGENTS.md`

## Scope

Implement approved-Seller-only APIs for overview statistics, product status distribution, verified sales, 10%/90% earnings analytics, read-only seller reviews, and whitelisted profile updates. All metrics must be computed server-side with MongoDB aggregation.

## API Requirements (Stage 09)

### Access & Scoping
- [ ] Enforce verifyToken, verifyActiveAccount, verifySeller; only approved, active Sellers.
- [ ] Derive seller identity from verified session; never from request body/query.
- [ ] Scope every product, order, payment, review, and earnings query to the seller's own resources.

### Overview & Aggregation
- [ ] Aggregation for total/approved/pending/rejected products, total sales, estimated earnings, average rating.
- [ ] Aggregation for product status distribution, best-selling products, monthly sales, and monthly earnings.
- [ ] Never fetch all orders/products to calculate on the client.
- [ ] No new business collection for analytics.

### Sales & Earnings
- [ ] Sales list/detail include only successfully paid transactions with 10% commission / 90% net breakdown.
- [ ] Pending/unapproved products must not generate sales/earnings entries.
- [ ] Date/product filters and pagination for sales.
- [ ] Reuse Stage 07 verified earnings data; do not accept client commission values.
- [ ] No payout automation.

### Reviews & Profile
- [ ] Seller reviews are read-only, filtered by product/rating, public-safe reviewer info only.
- [ ] Profile GET/PATCH with whitelisted fields; no role/status/financial changes.

## API Routes (Stage 09)

| Method | Route | Auth | Role | Purpose |
|---|---|---|---|---|
| GET | `/api/v1/seller/dashboard/summary` | Yes | Seller | Overview aggregation |
| GET | `/api/v1/seller/products` | Yes | Seller | Own products (reuse Stage 06) |
| GET | `/api/v1/seller/dashboard/product-status` | Yes | Seller | Status distribution |
| GET | `/api/v1/seller/sales` | Yes | Seller | Verified paid sales |
| GET | `/api/v1/seller/sales/:saleId` | Yes | Seller | Sale detail |
| GET | `/api/v1/seller/earnings` | Yes | Seller | Earnings summary/history |
| GET | `/api/v1/seller/earnings/monthly` | Yes | Seller | Monthly earnings series |
| GET | `/api/v1/seller/reviews` | Yes | Seller | Reviews on own products (read-only) |
| GET | `/api/v1/seller/profile` | Yes | Seller | Own profile |
| PATCH | `/api/v1/seller/profile` | Yes | Seller | Whitelisted update |

Reuse: Stage 06 product CRUD; Stage 07 `/api/v1/seller/orders` and earnings breakdown.

## Explicit Non-Goals

- No admin dashboard APIs (Stage 10).
- No Gemini AI features (Stage 11).
- No bank payout/withdrawal automation.
- No new business collections without verification.
