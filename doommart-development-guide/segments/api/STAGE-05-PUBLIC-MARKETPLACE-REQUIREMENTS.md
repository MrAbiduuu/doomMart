# Stage 05 Requirements — Public Marketplace (API Segment)

> Documentation-only. No application code should be created by this document.

## Source

- Stage prompt: `../../stages/05-public-marketplace.md`
- Global rules: `../../AGENTS.md`

## Scope

Provide real MongoDB-backed public APIs for homepage sections, explore/search/filter/sort/pagination, product details, reviews, and creator profiles. No fake data.

## API Requirements (Stage 05)

- [ ] Only approved products are returned for public endpoints.
- [ ] Product card responses include thumbnail, name, category, regular price, discount price, seller/creator, average rating, and public ID only.
- [ ] Never expose private storage identifiers, private file URLs, admin notes, rejection reasons, or private seller application data.
- [ ] Query params are validated and all filters work together.
- [ ] Search covers product name, descriptions, tags, creator where supported, and software/asset type via documented fields.
- [ ] Pagination metadata follows Stage 03 conventions.
- [ ] Reviews are approved/moderated and user-safe.
- [ ] Creator endpoints expose public profile fields and approved products only.
- [ ] Use existing Stage 03 collections only; no new business collections.
- [ ] If `featured` or `verifiedPurchase` fields are added, document them as additions to existing collections before use.

## API Routes (Stage 05)

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| GET | `/api/v1/products/featured?limit=6` | No | Public | Featured approved products | Backend limit 6 |
| GET | `/api/v1/products/trending?limit=...` | No | Public | Trending approved products | Sort by `totalSales` |
| GET | `/api/v1/products/recent?limit=...` | No | Public | Recently added approved products | Sort by creation date |
| GET | `/api/v1/products?...` | No | Public | Explore/search/filter/sort/paginate | Query params below |
| GET | `/api/v1/products/:productId` | No | Public | Product detail | Public-safe fields only |
| GET | `/api/v1/products/:productId/reviews` | No | Public | Verified/approved product reviews | No private buyer data |
| GET | `/api/v1/reviews?limit=4` | No | Public | Homepage customer reviews | Approved/moderated only |
| GET | `/api/v1/creators/featured?limit=...` | No | Public | Featured approved sellers/creators | Public-safe profile fields |
| GET | `/api/v1/creators/:creatorId` | No | Public | Creator public profile | No private application/admin data |
| GET | `/api/v1/creators/:creatorId/products` | No | Public | Creator approved products | Supports pagination |

## Explore Query Parameters

```text
q, category, minPrice, maxPrice, rating, fileType, sort, page, limit
```

Supported `sort` values:
- `price_asc`
- `price_desc`
- `recent`
- `best_selling`

## Explicit Non-Goals

- No seller product CRUD (Stage 06).
- No cart/checkout/payment logic (Stage 07).
- No dashboard APIs (Stages 08-10).
- No AI recommendation generation (Stage 11).
- No fake/dummy product or review data.
