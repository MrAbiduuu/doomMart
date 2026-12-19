# Stage 11 — Gemini AI Recommendations and Advanced Technical Challenges

> **Documentation-only prompt for future implementation.** This file is an instruction for an AI coding agent. Do not execute it as part of this documentation task.

## 1. Stage Objective

Act as a senior AI integration engineer and backend optimization specialist. Implement the mandatory advanced assignment requirements for DoomMart: a secure Google Gemini product recommendation system through Express with verified real product records, a premium AI recommendation UI, and verification/hardening of the four advanced technical challenges (server-side search/filtering, pagination, MongoDB aggregation/optimization, and reusable JWT verification/RBAC). Preserve the six-business-collection constraint and do not implement optional extras until all mandatory features are complete and tested.

## 2. Why This Stage Is Necessary

- Delivers the assignment's AI recommendation feature using real approved marketplace products, never invented data.
- Keeps the Gemini API key server-side and limits abuse through validation, rate limiting, and timeouts.
- Consolidates and verifies the advanced technical challenges introduced incrementally in Stages 05-10.
- Ensures analytics come from MongoDB aggregation with appropriate indexes, not full-collection client calculations.
- Confirms JWT/session verification and RBAC helpers are reusable, consistent, and return correct HTTP status codes.

## 3. Dependencies

- Requires Stages 01-10.
- Follows `../AGENTS.md` as the single source of permanent rules.
- Uses Stage 02 design system and winter visual identity for the AI interface.
- Uses Stage 03 schemas, aggregation conventions, and six-collection decision record.
- Uses Stage 04 Better Auth session/token verification and RBAC helpers.
- Uses Stage 05 search/filter/sort/pagination APIs and approved-only public products.
- Uses Stages 08-10 aggregation endpoints for buyer/seller/admin analytics.
- Aligns with:
  - `../segments/api/REQUIREMENTS.md`
  - `../segments/api/ROUTES.md`
  - `../segments/web/REQUIREMENTS.md`
  - `../segments/web/ROUTES.md`
  - `../segments/web/PAGES.md`
- Do not implement final testing/security audit/deployment work (Stage 12).
- Optional improvements may be deferred; they must not compromise the six-business-collection constraint.

## 4. Existing Project Inspection Instructions (Before Coding)

1. Inspect the repository and confirm Stages 01-10 outputs exist.
2. Read `AGENTS.md`, `PROJECT_STATUS.md`, `REQUIREMENTS_CHECKLIST.md`, this stage file, and both segment docs.
3. Inspect Stage 03 product/review schemas, indexes, and public-safe fields.
4. Inspect Stage 04 `verifyToken`, `verifyAdmin`, `verifySeller`, `verifyBuyer`, ownership, and blocking helpers.
5. Inspect Stage 05 search/filter/sort/pagination implementation and validation schemas; do not duplicate it.
6. Inspect Stages 08-10 aggregation pipelines and index usage; identify gaps rather than rebuilding.
7. Inspect existing AI folders/routes (`/api/v1/ai/recommendations`, web components) and avoid duplicates.
8. Inspect environment configuration for the Gemini key name only; never read or log secret values.
9. Record ambiguities (rate-limit policy, context size, optional features) before implementation.

## 5. Detailed Implementation Requirements

### 5.1 AI Product Recommendation System

Integrate Google Gemini through the Express backend only.

Recommended workflow:
1. Receive a user query.
2. Validate and sanitize the query.
3. Retrieve relevant approved marketplace products from MongoDB.
4. Prepare a limited product context for Gemini (IDs and public-safe metadata only).
5. Ask Gemini to rank relevant products from the provided context.
6. Validate returned product IDs against the retrieved records.
7. Return actual product records from MongoDB.
8. Display recommendations on the frontend.

Rules:
- Never expose the Gemini API key to the frontend.
- Do not allow Gemini to invent product names, prices, sellers, or IDs.
- Only recommend approved and available products.
- Avoid sending unnecessary personal information to Gemini.
- Use a deterministic fallback: if AI output is invalid, return the top relevant approved products from MongoDB or an empty state with retry.

Example user queries to support:
- "I need a modern SaaS dashboard template."
- "Find me a React admin panel."
- "I want minimalist presentation templates."
- "Recommend professional UI kits for Figma."

### 5.2 Recommendation API

Create an authenticated or appropriately rate-limited endpoint.

| Method | Route | Auth | Purpose |
|---|---|---|---|
| POST | `/api/v1/ai/recommendations` | Optional authenticated or rate-limited public | Rank approved products for a user query |
| POST | `/api/v1/ai/recommendations/feedback` | Authenticated (optional) | Record recommendation feedback if implemented |

Requirements:
- Validate query length/content with Zod; reject oversized payloads.
- Apply request size limits and rate limiting.
- Set a Gemini request timeout and handle timeouts safely.
- Parse model output defensively; accept only known product IDs from the retrieved context.
- Return Stage 03 standardized response shape with safe errors.
- Log failures server-side without logging secrets or full user queries unnecessarily.

### 5.3 AI User Interface

Create a premium AI recommendation interface (canonical route `/ai/recommendations`) and optional inline surfaces on `/explore` and `/products/[id]`.

Include:
- Query input with suggested example prompts.
- Loading animation.
- Recommendation cards using Stage 02 design system.
- Product details links.
- Empty state.
- API error feedback with retry option.
- DoomMart winter design system (dark emerald surfaces, gold/ice accents, subtle Motion).

Rules:
- Recommendations must be labeled as AI-assisted suggestions.
- Cards must link to real product detail routes and use real product data only.
- Graceful fallback when AI is unavailable; do not block marketplace browsing.
- Accessible form labels, focus states, and reduced-motion support.

### 5.4 AI Security and Reliability

Implement:
- Gemini API key in server-side environment variables only.
- Input validation and sanitization at the API boundary.
- Rate limiting per user or IP as appropriate.
- Request size limits.
- Timeout handling for Gemini calls.
- Safe model output parsing (schema/ID verification).
- Product ID verification against retrieved MongoDB records.
- Reasonable context limits (bounded product set, bounded prompt size).
- Safe error handling with no stack traces or secrets in client responses.
- Avoid sending personal information to Gemini.

### 5.5 Challenge 1 — Server-Side Search and Filtering

Verify and complete backend search by:
- Product name.
- Description.
- Tags.

Filters:
- Category.
- Minimum price.
- Maximum price.
- Rating.
- File type.

Sorting:
- Price low to high.
- Price high to low.
- Recently added.
- Best selling.

Requirements:
- All parameters must work together (from Stage 05).
- Filtering must happen in MongoDB.
- Only `approved` products are returned publicly.
- Validate sorting fields to prevent unsafe queries (whitelist).
- Reuse Stage 05 implementation; fix gaps rather than duplicating endpoints.

### 5.6 Challenge 2 — Pagination

Verify pagination on at least two pages.

Recommended:
- Explore Products (`/explore`).
- Admin Product Management (`/dashboard/admin/products`).
- Seller My Products (`/dashboard/seller/products`).
- Buyer Purchases (`/dashboard/buyer/purchases`).

Backend responses must include:
- Total result count.
- Current page.
- Total pages.
- Page size.
- Results.

Rules:
- Pagination must work with search, filters, and sorting.
- Use Stage 03 standardized pagination metadata.
- Document which pages were verified and fix inconsistencies.

### 5.7 Challenge 3 — MongoDB Aggregation and Optimization

Verify/implement aggregation pipelines for:
- Total sales.
- Gross revenue.
- Seller earnings.
- Platform commission.
- Average ratings.
- Product performance.
- Monthly sales.
- User registration statistics.
- Category distribution.

Requirements:
- Use MongoDB aggregation, not full-collection fetches for client calculations.
- Create appropriate indexes (single-field and compound based on actual query patterns).
- Inspect query performance using available tooling (for example `explain` where practical).
- Avoid unnecessary aggregation stages.
- Document indexes and query patterns in Stage 03 schema notes without adding new collections.

### 5.8 Challenge 4 — JWT Verification and RBAC

Verify and document reusable helpers:
- `verifyToken`
- `verifyAdmin`
- `verifySeller`
- `verifyBuyer`
- Ownership verification
- Account blocking verification

Rules:
- Use verified Better Auth session/token information.
- Handle missing credentials, invalid credentials, expired sessions, unauthorized roles, and forbidden resource ownership.
- Use correct HTTP status codes (401 unauthenticated, 403 forbidden, 404 where ownership concealment is preferred, 400 validation).
- Helpers must be reusable across buyer/seller/admin routes and AI endpoints.
- Never trust client-provided role or ownership fields.

### 5.9 Optional Improvements (After Mandatory Features)

Consider only after all mandatory features are complete and tested:
- Wishlist.
- Product Comparison.
- Coupon System.
- Seller Verification.
- Product Update Notifications.

Rules:
- Preserve the six-business-collection constraint.
- Use embedded fields or other compliant structures where required.
- Document each optional feature before implementation; do not silently add collections or requirements.
- If not implemented, record them as deferred in the completion report.

## 6. Frontend Requirements

- Next.js App Router + TypeScript with Stage 02 design system.
- Dedicated `/ai/recommendations` page with query input, example prompts, loading animation, recommendation cards, detail links, empty/error/retry states.
- Optional inline recommendation sections on `/explore` and `/products/[id]` labeled as AI suggestions with graceful fallback.
- Responsive, accessible, and reduced-motion friendly.
- Sonner for feedback where appropriate; Motion used subtly.

## 7. Backend Requirements

- Gemini integration confined to server-side services/config.
- Gemini API key stored in environment variables; never in client bundles or docs with values.
- Zod validation for recommendation requests and model output.
- Rate limiting and request size limits on recommendation endpoints.
- Timeout handling and safe fallbacks.
- Product ID verification against approved MongoDB records before returning recommendations.
- Reuse/fix Stage 05 search/filter/sort/pagination and Stage 08-10 aggregation; no duplicate endpoints.
- Document indexes and query performance checks.
- Ensure auth/RBAC helpers return correct status codes and are used consistently.

## 8. Database Requirements

- Use Stage 03 collections only (`users`, `sellerapplications`, `products`, `orders`, `reviews`, `payments`) plus Better Auth internal persistence.
- No new business collection for AI recommendations or optional features without explicit verification.
- Use existing approved/product/index fields for recommendation context.
- Document any embedded fields used for optional features in Stage 03 schema notes before implementation.
- Verify indexes for catalog search/filter/sort, order/payment lookups, review queries, and user role/status queries.

## 9. Security Requirements

- Never expose Gemini API keys or other secrets.
- Validate/sanitize all user queries and model output.
- Rate-limit and size-limit AI endpoints.
- Enforce approved/available product filtering server-side.
- Verify returned product IDs against MongoDB; reject invented IDs.
- Avoid sending personal data to Gemini.
- Return safe errors with no stack traces.
- Maintain server-side RBAC/ownership enforcement for authenticated routes.

## 10. UI/UX Requirements

- Premium, cinematic, minimal, modern, consistent, responsive, accessible.
- Clear AI suggestion labeling and honest fallback behavior.
- Loading animation that does not block navigation.
- Empty state explains how to refine the query.
- Error state offers retry and returns to marketplace.
- Recommendation cards show real thumbnail/name/price/creator/rating and link to real products.

## 11. API Routes (Stage 11)

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| POST | `/api/v1/ai/recommendations` | Optional/rate-limited | Public or Buyer | Rank approved products from user query | Gemini server-side only; ID verification |
| POST | `/api/v1/ai/recommendations/feedback` | Yes | Buyer | Recommendation feedback | Optional; if implemented |

Existing routes to verify/harden (do not duplicate):
- `GET /api/v1/products?...` — search/filter/sort/pagination (Stage 05).
- Buyer/seller/admin aggregation endpoints (Stages 08-10).
- Auth/RBAC middleware used across all protected routes (Stage 04+).

## 12. Web Routes / Pages (Stage 11)

| Route | Access | Purpose | Key UI/Behavior Requirements |
|---|---|---|---|
| `/ai/recommendations` | Public or authenticated (documented) | Dedicated AI recommendation interface | Query input, examples, loading, cards, detail links, empty/error/retry |
| `/explore` (AI section) | Public | Inline recommendations | Clearly labeled AI suggestions; graceful fallback |
| `/products/[id]` (AI section) | Public | Related AI recommendations | Non-blocking; real products only |

## 13. API Integration Requirements

- Recommendations must return actual MongoDB product records, never Gemini-invented data.
- Use approved and available products only.
- Validate/sanitize input and model output; verify product IDs server-side.
- If Gemini fails or times out, return safe fallback/empty state with retry guidance.
- No Gemini secret in client bundles or documentation values.

## 14. Testing Requirements

Perform and record:

- [ ] Gemini key is server-side only; no secret in frontend/docs.
- [ ] Example queries return real approved products.
- [ ] Gemini-invented product IDs/names/prices are rejected.
- [ ] Only approved and available products are recommended.
- [ ] Query validation, size limits, rate limits, and timeouts work.
- [ ] AI UI shows loading, empty, error, retry, and responsive states.
- [ ] Search, filters, sorting, and pagination work together in MongoDB.
- [ ] Only approved products appear in public search.
- [ ] Pagination includes total/current page/total pages/page size/results on at least two pages.
- [ ] Aggregation powers analytics; no full-collection client calculations.
- [ ] Indexes exist for common query patterns; performance inspected where practical.
- [ ] `verifyToken`/role/ownership/blocking helpers return correct status codes.
- [ ] No new business collection was added for AI or optional features.
- [ ] Optional features are either fully documented and compliant or explicitly deferred.

## 15. Acceptance Criteria

1. Gemini recommendations return actual marketplace products.
2. Search and filters work together.
3. Pagination works on at least two pages.
4. MongoDB aggregation powers analytics.
5. Relevant database indexes exist.
6. JWT verification and RBAC are reusable.
7. Advanced features are documented and tested.
8. No invented products, prices, sellers, or IDs are returned.
9. No secrets are exposed to frontend or documentation.
10. The six-business-collection constraint is preserved.

## 16. Documentation Update Instructions

After implementation (future), update:

- `../PROJECT_STATUS.md` — Stage 11 status, summary, tests, issues.
- `../REQUIREMENTS_CHECKLIST.md` — AI/challenge/optional feature items.
- `../segments/api/REQUIREMENTS.md` — AI API/security and advanced challenge requirements.
- `../segments/api/ROUTES.md` — AI recommendation endpoints and verified existing routes.
- `../segments/web/REQUIREMENTS.md` — AI UI requirements.
- `../segments/web/ROUTES.md` and `../segments/web/PAGES.md` — `/ai/recommendations` and inline AI surfaces.
- Stage 03 schema/index notes for any documented indexes or embedded optional-feature fields.
- Document Gemini environment variable names (no values) and rate-limit policy.

## 17. Expected Completion Report

Provide a report containing:

- Stage: `11 - Gemini AI Recommendations and Advanced Technical Challenges`
- Status: Completed / Blocked / Partially Completed
- Files created/modified (paths)
- Gemini integration summary and env var names (no secrets)
- Recommendation workflow validation and product ID verification summary
- AI UI states and routes
- Security controls (validation, rate limits, size limits, timeouts)
- Challenge 1-4 verification results (search/filter, pagination, aggregation/indexes, JWT/RBAC)
- Indexes added/verified and performance notes
- Optional features implemented or explicitly deferred
- Tests performed with results
- Outstanding issues/assumptions
- Confirmation that six-business-collection constraint was preserved and no Stage 12 work was done
