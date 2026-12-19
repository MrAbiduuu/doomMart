# Stage 03 Requirements — Database & Backend Architecture (API Segment)

> Documentation-only. No application code should be created by this document.

## Source

- Stage prompt: `../../stages/03-database-backend.md`
- Global rules: `../../AGENTS.md`

## Scope

Backend architecture and database design before business APIs.

## API Requirements (Stage 03)

- [ ] Inspect original assignment and document the mandatory six-collection constraint.
- [ ] Propose and document a six-business-collection schema satisfying the constraint.
- [ ] Document which records are embedded (purchased items, discounts, moderation info, preview images, tags, aggregates).
- [ ] Document Better Auth internal persistence separately from business collections.
- [ ] Do not silently add extra business collections; flag deviations.
- [ ] Define TypeScript interfaces and MongoDB schemas with validation for:
  - [ ] User
  - [ ] Seller Application
  - [ ] Product
  - [ ] Order (with embedded purchased items/discounts/prices at purchase)
  - [ ] Review
  - [ ] Payment
- [ ] Implement modular layers: routes, controllers, services, models, validators, middlewares, utilities, config.
- [ ] Implement centralized response handling and error handling.
- [ ] Implement request/query validation, pagination metadata, standardized errors, safe filtering, sanitization.
- [ ] Define indexes for product status, category, seller ID, price, tags, created date, total sales, buyer ID, order status, review product ID; use compound indexes where justified.
- [ ] Apply security rules: validation, no mass assignment, no client-trusted ownership IDs, no plaintext passwords, no unsafe Mongo operators, secrets in env vars.
- [ ] Backend must start successfully and connect to MongoDB.
- [ ] Do not implement payment, authentication, or dashboard business logic in this stage.

## Proposed Six Business Collections (Subject to Verification)

| # | Collection | Purpose |
|---:|---|---|
| 1 | `users` | Users/profiles/roles/account status |
| 2 | `sellerapplications` | Seller applications |
| 3 | `products` | Digital products |
| 4 | `orders` | Orders + embedded purchased items |
| 5 | `reviews` | Reviews/ratings/moderation |
| 6 | `payments` | Payment records/references |

**Ambiguity flag:** Original assignment mentions a six-collection design but does not clearly enumerate the six business collections in this documentation context. Verify before treating the proposed list as final.

## API Routes (Stage 03)

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| GET | `/api/v1/health` | No | Public | Confirm backend starts | Allowed in this stage |
| GET | `/api/v1/version` | No | Public (optional) | Safe version metadata | Optional |

No business routes (products, cart, checkout, auth, dashboards) in Stage 03.

## API Documentation Files Required (Future Implementation)

- `DATABASE_SCHEMA.md`
- `ENTITY_RELATIONSHIPS.md`
- `API_RESPONSE_CONVENTIONS.md`
- `INDEXES.md`
- `COLLECTION_COUNT_DECISION.md`

## Web Routes / Pages

- None new in Stage 03 (backend architecture stage).

## Explicit Non-Goals (Stage 03)

- No authentication business implementation.
- No Stripe payment logic.
- No dashboard endpoints/business logic.
- No marketplace/cart endpoints.
- No frontend pages.
