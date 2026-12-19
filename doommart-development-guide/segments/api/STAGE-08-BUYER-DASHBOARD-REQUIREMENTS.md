# Stage 08 Requirements — Buyer Dashboard (API Segment)

> Documentation-only. No application code should be created by this document.

## Source

- Stage prompt: `../../stages/08-buyer-dashboard.md`
- Global rules: `../../AGENTS.md`

## Scope

Implement buyer-scoped APIs for overview statistics, purchases/orders/transactions, reviews, profile, downloads, and activity. All data must derive from authenticated active Buyer identity.

## API Requirements (Stage 08)

### Access & Scoping
- [ ] Enforce verifyToken, verifyActiveAccount, verifyBuyer on all buyer routes.
- [ ] Derive buyerId only from verified session; never from request body/query.
- [ ] Scope every query to the authenticated buyer.

### Overview
- [ ] Use MongoDB aggregation for total purchases, total amount spent, downloadable product count, and review count.
- [ ] Recent purchases/downloads/activity come from real records only.

### Purchases & Transactions
- [ ] Purchase history with pagination/filtering.
- [ ] Order detail and payment/transaction detail with ownership checks.

### Reviews
- [ ] Buyer can list/create/update/delete own reviews.
- [ ] Require successful purchase for review creation.
- [ ] One review per purchased product via backend constraint/index.
- [ ] Sellers cannot review own products.
- [ ] Public review display remains approved/moderated only.

### Profile & Downloads
- [ ] Profile GET/PATCH with whitelisted fields only.
- [ ] No role/status/auth identifier changes.
- [ ] Download list from paid owned products only.
- [ ] Reuse Stage 07 short-lived download URL generation.

## API Routes (Stage 08)

| Method | Route | Auth | Role | Purpose |
|---|---|---|---|---|
| GET | `/api/v1/buyer/dashboard/summary` | Yes | Buyer | Overview aggregation |
| GET | `/api/v1/buyer/purchases` | Yes | Buyer | Purchase history |
| GET | `/api/v1/buyer/purchases/:orderId` | Yes | Buyer | Order detail |
| GET | `/api/v1/buyer/purchases/:orderId/payment` | Yes | Buyer | Transaction details |
| GET | `/api/v1/buyer/reviews` | Yes | Buyer | Own reviews |
| POST | `/api/v1/buyer/reviews` | Yes | Buyer | Create review |
| PATCH | `/api/v1/buyer/reviews/:reviewId` | Yes | Buyer | Update review |
| DELETE | `/api/v1/buyer/reviews/:reviewId` | Yes | Buyer | Delete review |
| GET | `/api/v1/buyer/profile` | Yes | Buyer | Profile data |
| PATCH | `/api/v1/buyer/profile` | Yes | Buyer | Profile update |
| GET | `/api/v1/buyer/downloads` | Yes | Buyer | Paid owned downloads |
| GET | `/api/v1/buyer/activity` | Yes | Buyer | Recent activity |

## Database Notes

- Use Stage 03 collections only.
- Add unique buyer/product constraint on reviews.
- No new business collection for download activity without verification.

## Explicit Non-Goals

- No seller/admin dashboards.
- No Gemini AI features.
- No fake stats/data.
