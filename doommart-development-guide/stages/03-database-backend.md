# Stage 03 — Database Design and Backend Architecture

> **Documentation-only prompt for future implementation.** This file is an instruction for an AI coding agent. Do not execute it as part of this documentation task.

## 1. Stage Objective

Act as a senior backend architect specializing in Express.js, TypeScript, and MongoDB. Inspect the complete assignment and design the DoomMart backend architecture before implementing business APIs. Define the six-collection constraint, data models/relationships, modular architecture, API standards, indexes, security controls, and required architecture documentation. Verify the backend starts and can connect to MongoDB.

## 2. Why This Stage Is Necessary

- Prevents premature business APIs from hard-coding inconsistent data structures.
- Locks down the ambiguous **six-business-collection requirement** before future stages depend on the schema.
- Establishes a consistent backend architecture for auth, payments, dashboards, and AI stages.
- Defines response, validation, error, pagination, and index standards used by every later API.
- Separates Better Auth internal persistence from DoomMart business collections.

## 3. Dependencies

- Requires Stage 01 (Project Foundation and Repository Setup).
- Follows `../AGENTS.md` (single source of permanent rules).
- Uses design/system conventions from Stage 02 where relevant (do not rebuild UI).
- Aligns with:
  - `../segments/api/REQUIREMENTS.md`
  - `../segments/api/ROUTES.md`
  - `../REQUIREMENTS_CHECKLIST.md`
- Does not implement Stage 04 auth business logic, Stage 07 payments, or dashboards.

## 4. Existing Project Inspection Instructions (Before Coding)

1. Inspect the repository structure and confirm Stage 01/02 outputs exist.
2. Read `AGENTS.md`, `PROJECT_STATUS.md`, `REQUIREMENTS_CHECKLIST.md`, this stage file, and API segment docs.
3. Reinspect the original assignment (if available in the workspace or provided by the user) for the exact six-collection wording.
4. Search existing code for any schema/model/backend scaffolding; avoid duplicating or overwriting unrelated user work.
5. Confirm backend dependencies available (Express, TypeScript, Mongoose or equivalent, Zod, env/config tooling).
6. Record the six-collection decision as a formal decision record before creating models.
7. If the original assignment cannot be inspected, document the ambiguity and use the proposed schema in this stage without claiming final compliance until verified.

## 5. Six-Collection Constraint (Must Be Preserved and Documented)

The supplied assignment mentions a mandatory **six-collection design** but does not clearly enumerate its six business collections in this documentation context.

### Required Actions Before Implementation

- [ ] Reinspect the original assignment.
- [ ] Quote/summarize the six-collection constraint in a decision record.
- [ ] Document which entities are business collections and which are embedded.
- [ ] Document Better Auth internal persistence separately (auth collections do not count as business collections unless the assignment explicitly says so).
- [ ] Do not silently introduce extra business collections.
- [ ] If extra collections are unavoidable, document them as a deviation requiring verification/approval.

### Proposed Six Business Collections (Subject to Original Assignment Verification)

| # | Business Collection | Purpose | Notes |
|---:|---|---|---|
| 1 | `users` | User/profile records for all roles | Role/account status stored here; Better Auth internal auth records kept separately |
| 2 | `sellerapplications` | Seller onboarding requests | Applicant reference, status, admin decision/feedback |
| 3 | `products` | Digital product listings | Seller reference, pricing, metadata, private storage identifier, approval/rating aggregates |
| 4 | `orders` | Purchases and purchased item snapshots | Purchased items embedded with price-at-purchase; Stripe references; order/payment status fields |
| 5 | `reviews` | Product reviews/ratings | Buyer/product refs, moderation fields |
| 6 | `payments` | Payment records/references | Stripe references, payment status/amount/currency; separate from orders for audit/history |

### Records That Can Be Embedded (Proposed)

- Purchased items/line items inside `orders` (prices and seller refs captured at purchase time).
- Discounts applied at purchase time inside `orders`.
- Product preview image URLs/keys inside `products` (as array of strings/objects, not its own collection).
- Tags inside `products` (array of strings).
- Moderation metadata inside `reviews` and `sellerapplications`/`products` as appropriate.
- Rating aggregates (`totalSales`, `averageRating`) inside `products`.

### Better Auth Internal Persistence (Separate)

- Better Auth may require its own internal collections such as accounts/sessions/verification tokens (names depend on adapter/config).
- Document these as **authentication infrastructure collections**, not DoomMart business collections.
- Do not store plaintext passwords. Use Better Auth's credential storage conventions.
- User identity linkage must be documented (e.g., `users._id` ↔ Better Auth user id).

## 6. Data Modeling Requirements

Define TypeScript interfaces and MongoDB schemas (Mongoose or equivalent) with appropriate validation.

### 6.1 User

Required fields:
- Name
- Email
- Profile image
- Role (`buyer`, `seller`, `admin`)
- Account status (e.g., `active`, `suspended`, `banned`)
- Phone
- Bio
- Created date

Additional fields as needed:
- Updated date
- Better Auth user reference/link (if separate)
- Seller profile/store fields if not embedded elsewhere (document decision)

### 6.2 Seller Application

Required fields:
- Applicant reference
- Store name
- Store description
- Application status (`pending`, `approved`, `rejected`)
- Admin decision (by/admin ref)
- Rejection reason
- Submission date

Additional:
- Reviewed date
- Admin note
- Timestamps

### 6.3 Product

Required fields:
- Seller ID
- Name
- Category
- Descriptions (short/long or structured)
- Thumbnail
- Preview images
- Private file storage identifier
- Regular price
- Discount price
- Tags
- File type
- File size
- Approval status (e.g., `pending`, `approved`, `rejected`, `draft`/`published` as documented)
- Rejection reason
- Total sales
- Average rating
- Timestamps

Constraints:
- Private storage identifier must never be exposed in public API responses unless an authorized download flow explicitly requires it.
- Price fields must be validated as non-negative numbers; currency documented.

### 6.4 Order

Required fields:
- Buyer reference
- Products and seller references (embedded purchased items)
- Product prices at purchase time
- Discounts
- Subtotal
- Total amount
- Payment status
- Order status
- Stripe references
- Timestamps

Embedded purchased item structure should include:
- Product reference
- Seller reference
- Product name snapshot
- Unit price at purchase
- Quantity
- Discount applied
- Line total
- Digital asset/storage reference needed for authorized download (secure handling required)

### 6.5 Review

Required fields:
- Buyer reference
- Product reference
- Rating
- Comment
- Moderation information (status, moderator ref, reason)
- Timestamps

### 6.6 Payment

Required fields:
- Order reference
- Buyer reference
- Stripe payment/reference IDs
- Amount
- Currency
- Payment status
- Payment method/last4 (if available and safe)
- Created/updated timestamps
- Extra metadata limited to safe, non-secret data

### 6.7 Additional Embedded Structures

Define any additional embedded structures required by the six-collection design, such as:
- `Money { amount, currency }`
- `PurchasedItem`
- `DiscountSnapshot`
- `ModerationInfo`
- `Address`/billing summary only if required and safe (do not invent beyond assignment).

## 7. Backend Architecture Requirements

Implement a modular architecture with clear layers:

```
routes/         # HTTP route definitions (thin)
controllers/    # Request/response orchestration
services/       # Business logic/use-cases (no HTTP concerns where possible)
models/         # MongoDB schemas/interfaces
validators/     # Zod schemas for body/query/params/headers
middlewares/    # Auth placeholder, RBAC placeholder, validation, error handling, logging
utilities/      # Helpers (pagination, apiResponse, sanitization)
config/         # Env/config loading, DB connection, constants
docs/ or docs/api/  # Schema docs, ERD, API conventions, index docs, decision record
```

Rules:
- Keep controllers thin; business logic in services.
- Use typed interfaces and avoid `any`.
- Centralize API response handling and error handling.
- Do not implement auth/payment/dashboard business logic in this stage; create structure/placeholders only where needed for architecture (clearly documented as non-functional stubs).
- If middleware for auth/RBAC is scaffolded, it must not be bypassable by client input and must be finalized in Stage 04.

## 8. API Standards Requirements

- [ ] Consistent success response shape (e.g., `{ success, data, meta }`).
- [ ] Consistent error response shape (e.g., `{ success: false, error: { code, message, details? } }`).
- [ ] Proper HTTP status codes (200, 201, 204, 400, 401, 403, 404, 409, 422, 500).
- [ ] Request validation (body, params, query) with Zod.
- [ ] Query validation for filters/sort/pagination.
- [ ] Pagination metadata (`page`, `limit`, `total`, `totalPages`) for list endpoints.
- [ ] Standardized errors; no stack traces/leaks in responses.
- [ ] Safe filtering (whitelist allowed filter/sort fields; no arbitrary Mongo operators from query strings).
- [ ] Input sanitization for user-generated text.
- [ ] Structured logging for server-side diagnosis (no secrets).

## 9. API Routes / Pages for This Stage

### API Routes (Stage 03)

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| GET | `/api/v1/health` | No | Public | Verify API starts and responds | Accept health-only route in this stage |
| GET | `/api/v1/version` | No | Public (optional) | Safe build/version metadata | Optional; no secrets |

> Do **not** implement product/cart/order/payment/auth/dashboard business routes in Stage 03. Keep them documented for future stages only.

### Web Routes / Pages (Stage 03)

| Route | Access | Purpose | Notes |
|---|---|---|---|
| None new | - | - | This is a backend architecture stage; no new frontend pages required |

## 10. MongoDB Optimization Requirements

Prepare indexes (create definitions/migrations or model indexes) for:

- Product status
- Category
- Seller ID
- Price (regular/discount)
- Tags
- Creation date
- Total sales
- Buyer ID
- Order status
- Review product ID

Use compound indexes where query patterns justify them, e.g.:
- Products: `(status, category, createdAt)`, `(sellerId, createdAt)`, `(tags, status)`
- Orders: `(buyerId, createdAt)`, `(sellerRefs.sellerId, createdAt)`, `(status, createdAt)`
- Reviews: `(productId, createdAt)`, `(productId, rating)`
- Seller Applications: `(status, submittedAt)`

Document index rationale and query patterns. Avoid over-indexing.

## 11. Security Requirements

- Validate all incoming data.
- Prevent mass assignment (whitelist fields on create/update).
- Avoid trusting client-provided ownership IDs (derive from session in future stages).
- Never expose private storage identifiers unnecessarily.
- Never store plaintext passwords (Better Auth handles credentials).
- Prevent unsafe MongoDB query operators (block `$where`, `$gt` from user query strings unless explicitly intended and sanitized).
- Keep credentials in environment variables; do not commit `.env`.
- Use safe error messages and server-side logs.

## 12. Frontend Requirements

- None for this stage beyond preserving existing Stage 02 UI.
- Do not modify business pages; they are future stages.
- If API docs page/preview is added, keep it internal and non-sensitive.

## 13. Backend Requirements

- Backend must start successfully.
- Backend must connect to MongoDB Atlas (or configured local/documented test instance) without leaking credentials.
- Implement routes/controllers/services/models/validators/middlewares/utilities/config structure.
- Implement centralized response/error handling and DB connection lifecycle handling.
- Create documentation files described below.

## 14. Database Requirements

- MongoDB Atlas primary database.
- Six business collections constraint documented with decision record.
- Schemas/interfaces created for the six proposed collections and embedded structures.
- Better Auth internal persistence documented separately (not implemented as auth business logic).

## 15. API Integration Requirements

- Define planned API contract conventions used by later stages.
- No live third-party integration (Stripe, Gemini, S3) implementation in this stage.
- Health/version routes may report safe service status only.

## 16. Testing Requirements

Perform and record:

- [ ] Type check passes.
- [ ] Lint passes (if configured).
- [ ] Backend starts successfully.
- [ ] MongoDB connection succeeds (using env/config without exposing credentials).
- [ ] Health endpoint responds successfully.
- [ ] Zod validators reject malformed sample inputs (unit or manual check).
- [ ] Response/error helpers produce consistent shapes.
- [ ] Index definitions compile/load without errors.
- [ ] Documentation files exist and match implemented schema.

## 17. Acceptance Criteria

1. All required business entities/relationships are documented.
2. The six-collection constraint is documented, verified/ambiguous status is clear, and a proposed schema satisfies it without silent extra collections.
3. Better Auth internal persistence is documented separately.
4. TypeScript interfaces and MongoDB schemas exist with appropriate validation.
5. Modular backend architecture is in place (routes, controllers, services, models, validators, middlewares, utilities, config).
6. API response conventions, error handling, validation, pagination, filtering, and sanitization are implemented.
7. Indexes are defined/documented for all required fields.
8. Security rules are applied (no mass assignment, no plaintext passwords, no unsafe query operators).
9. Backend starts and connects to MongoDB.
10. No payment, authentication, or dashboard business logic is implemented.

## 18. Documentation Update Instructions

Create/update:

- `../../PROJECT_STATUS.md` — Stage 03 status/summary/tests/issues.
- `../../REQUIREMENTS_CHECKLIST.md` — database/backend requirements and six-collection verification flag.
- `../segments/api/REQUIREMENTS.md` — Stage 03 architecture status only if needed.
- `../segments/api/ROUTES.md` — confirm health/version only for this stage.
- Backend documentation folder (e.g., `apps/api/docs/` or equivalent):
  - `DATABASE_SCHEMA.md`
  - `ENTITY_RELATIONSHIPS.md`
  - `API_RESPONSE_CONVENTIONS.md`
  - `INDEXES.md`
  - `COLLECTION_COUNT_DECISION.md`

## 19. Expected Completion Report

Provide a report containing:

- Stage: `03 - Database Design and Backend Architecture`
- Status: Completed / Blocked / Partially Completed
- Files created/modified (paths)
- Six-collection constraint: original wording/verification status and final decision
- Business collections list and embedded records list
- Better Auth internal collections documentation summary
- Schemas/interfaces implemented
- Architecture layers implemented
- API response/error/validation/pagination conventions summary
- Indexes defined with rationale
- Tests/checks run with results
- Security controls implemented
- Outstanding issues/assumptions (especially six-collection ambiguity)
- Confirmation that no auth/payment/dashboard business logic was implemented
