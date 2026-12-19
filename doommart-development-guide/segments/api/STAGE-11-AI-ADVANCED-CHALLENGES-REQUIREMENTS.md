# Stage 11 Requirements — Gemini AI & Advanced Challenges (API Segment)

> Documentation-only. No application code should be created by this document.

## Source

- Stage prompt: `../../stages/11-ai-advanced-challenges.md`
- Global rules: `../../AGENTS.md`

## Scope

Implement secure Gemini-backed product recommendations over verified approved products, and verify/harden the four advanced technical challenges already introduced in earlier stages.

## AI Requirements

- [ ] Gemini integration server-side only; API key in env vars, never in client/docs values.
- [ ] Validate/sanitize user query with Zod; request size limits and rate limiting.
- [ ] Retrieve approved marketplace products; bounded prompt context (IDs + public-safe metadata only).
- [ ] Ask Gemini to rank from provided products; verify returned IDs against retrieved records.
- [ ] Return actual MongoDB product records; reject invented names/prices/sellers/IDs.
- [ ] Timeout handling and safe fallback/empty state; safe errors with no stack traces.
- [ ] Avoid sending unnecessary personal information to Gemini.
- [ ] Optional feedback endpoint only if implemented and buyer-authenticated.

## Advanced Challenges (Verify/Harden)

- [ ] Challenge 1: MongoDB server-side search by name/description/tags with category, price, rating, file type filters and whitelisted sorts; all params together; approved only.
- [ ] Challenge 2: Pagination metadata (total, current page, total pages, page size, results) working with filters/sort on at least two pages.
- [ ] Challenge 3: Aggregation for sales/revenue/earnings/commission/ratings/performance/monthly/registrations/category; indexes and performance checks; no full-collection client calculations.
- [ ] Challenge 4: Reusable verifyToken/verifyAdmin/verifySeller/verifyBuyer/ownership/blocking helpers with correct HTTP status codes.

## API Routes (Stage 11)

| Method | Route | Auth | Role | Purpose |
|---|---|---|---|---|
| POST | `/api/v1/ai/recommendations` | Optional/rate-limited | Public or Buyer | Rank approved products from query |
| POST | `/api/v1/ai/recommendations/feedback` | Yes | Buyer | Feedback (optional) |

Verify/harden existing routes: `GET /api/v1/products?...` (Stage 05), aggregation endpoints (Stages 08-10), auth/RBAC middleware.

## Database Constraint

- Use Stage 03 six business collections only; no AI/optional-feature collection without verification.
- Document indexes and any embedded optional fields in Stage 03 notes before use.

## Explicit Non-Goals

- No Stage 12 testing/security audit/deployment work.
- No invented product data.
- No secret exposure.
- No new business collection silently introduced.
