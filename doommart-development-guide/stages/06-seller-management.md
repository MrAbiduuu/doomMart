# Stage 06 — Seller Applications and Product Management

> **Documentation-only prompt for future implementation.** This file is an instruction for an AI coding agent. Do not execute it as part of this documentation task.

> Stage 05 public marketplace requirements were provided again and remain documented in `05-public-marketplace.md`. This stage adds seller onboarding and product management only.

## 1. Stage Objective

Act as a senior full-stack engineer. Implement the complete DoomMart seller onboarding and seller product management system: authenticated buyer applications, admin approval/rejection with role promotion, dynamic categories, private digital file uploads, product submission with Pending approval, seller-owned product management, and server-side enforcement of ownership/status/security rules.

## 2. Why This Stage Is Necessary

- Converts approved buyers into sellers through a trusted backend-controlled workflow.
- Enables creators to submit digital products before any seller dashboard analytics or payments are built.
- Protects private digital files and prevents sellers from approving their own products or modifying protected fields.
- Establishes moderation/rejection feedback needed by seller UI and later admin dashboards.
- Proves the six-business-collection schema can support applications, products, and private storage references without adding new business collections.

## 3. Dependencies

- Requires Stages 01-05.
- Follows `../AGENTS.md` as the single source of permanent rules.
- Uses Stage 03 schemas, validation, API response conventions, and six-collection decision record.
- Uses Stage 04 Better Auth session verification and RBAC middleware.
- Uses Stage 02 design system components and Stage 05 public product cards where relevant.
- Aligns with:
  - `../segments/api/REQUIREMENTS.md`
  - `../segments/api/ROUTES.md`
  - `../segments/web/REQUIREMENTS.md`
  - `../segments/web/ROUTES.md`
  - `../segments/web/PAGES.md`
- Do not implement cart/checkout/payments (Stage 07), dashboards/buyer/admin screens (Stages 08-10), or AI recommendations (Stage 11). Admin APIs required here are allowed; the full admin dashboard UI belongs to Stage 10.

## 4. Existing Project Inspection Instructions (Before Coding)

1. Inspect the repository and confirm Stages 01-05 outputs exist.
2. Read `AGENTS.md`, `PROJECT_STATUS.md`, `REQUIREMENTS_CHECKLIST.md`, this stage file, and both segment docs.
3. Inspect Stage 03 `users`, `sellerapplications`, and `products` schemas and the collection-count decision record.
4. Inspect Stage 04 `verifyToken`, role middleware, session handling, and role-change safeguards.
5. Inspect existing web route folders for seller/apply and product management; avoid duplicate dynamic segments.
6. Inspect current upload/storage configuration and environment variables without exposing secret values.
7. Inspect existing Stage 02 form, upload, dialog, toast, table, and status badge components.
8. Record any ambiguity (especially category taxonomy and upload strategy) before implementation.

## 5. Detailed Implementation Requirements

### 5.1 Seller Application

Canonical route: `/become-seller`

Rules:
- Only authenticated users with the **Buyer** role can apply.
- Application fields:
  - Store Name
  - Store Description
  - Contact Information
  - Additional necessary store details
- Application statuses:
  - `pending`
  - `approved`
  - `rejected`
- Prevent duplicate pending applications.
- Buyers can view their application status.
- Pending and rejected applicants cannot access the Seller Dashboard.
- Only Admins can approve or reject applications.
- Approval automatically changes the Buyer role to Seller.
- Rejection must include a reason.
- Role changes must happen on the backend using Stage 04 safe role-change logic.
- Seller permissions are granted only after approved application processing.

### 5.2 Seller Product Submission

Canonical route: `/dashboard/seller/products/add`

Build a complete product submission form with:
- Product Name
- Category
- Short Description
- Full Description
- Thumbnail Image
- Preview Images
- Digital Product File
- Regular Price
- Optional Discount Price
- Tags
- File Type
- File Size

Requirements:
- Load active categories dynamically.
- Validate every required field.
- Validate permitted file extensions and MIME types.
- Enforce upload size limits.
- Validate prices and discount rules (discount price must be valid and less than regular price when present).
- Display upload progress.
- Display image/file previews.
- Support upload cancellation where practical.
- Store product files privately in S3-compatible storage.
- Save storage identifiers/keys, not public file URLs.
- New products must have `pending` approval status.

### 5.3 My Products

Canonical route: `/dashboard/seller/products`

Display:
- Product Name
- Category
- Price
- Sales
- Rating
- Approval Status
- Created Date

Implement:
- Product details
- Update product
- Archive product
- Delete product
- Status filtering
- Search
- Pagination

Rules:
- Sellers must only access their own products.
- When important product information changes, return the product to `pending` approval.
- Display rejection reasons from Admin.
- Sellers cannot modify sales, ratings, approval status, ownership, or commission.

### 5.4 Product Ownership and Security

Express must verify:
- Seller role.
- Product ownership.
- Upload permissions.
- Product status transitions.
- File ownership.
- Valid product updates.

Sellers cannot:
- Approve their own products.
- Change their approval status.
- Manipulate sales.
- Modify ratings.
- Modify platform commission.
- Access another seller’s products or files.

### 5.5 Admin Integration

Ensure Seller Applications and Product Management can be managed through Admin APIs.

Record:
- Admin decision.
- Decision timestamp.
- Rejection reason.
- Relevant status changes.

Rules:
- Admin APIs must require `admin` role.
- Admin approval/rejection of applications must use the same role-change safeguards as Stage 04.
- Admin product approval/rejection must update product status and rejection reason without mutating seller-owned sales/rating data.
- Full admin dashboard UI is Stage 10; this stage only requires APIs and any minimal internal calls needed for seller feedback.

### 5.6 Frontend Experience

Build polished interfaces for:
- Application submission
- Application status
- Product submission
- Upload progress
- Product management tables
- Product editing
- Confirmation dialogs
- Success/error notifications

Follow Stage 02 design identity and component patterns. Do not build unrelated dashboard pages.

## 6. Frontend Requirements

- Next.js App Router + TypeScript.
- Use Stage 02 design system (forms, dropdowns, tables, status badges, dialogs, skeletons, empty/error states, toasts).
- Use React Hook Form + Zod for application/product forms.
- Use Sonner for success/error feedback.
- Use Motion subtly for transitions; respect reduced motion.
- Responsive layouts for mobile/tablet/desktop.
- Upload UI must show progress, preview, and cancellation where practical.
- Pending/rejected sellers see clear status messaging and no Seller Dashboard access.
- Product management must support status filter, search, pagination, and safe confirmation for destructive actions.

## 7. Backend Requirements

- Implement application CRUD with duplicate-pending prevention.
- Enforce role changes server-side on approval.
- Implement upload authorization and private storage key registration.
- Implement product create/list/detail/update/archive/delete for seller-owned products.
- Implement admin application decision APIs and admin product moderation APIs.
- Enforce whitelist-based updates to prevent mass assignment.
- Validate all body/query/params with Zod.
- Derive applicant/seller IDs from verified session, never from request body.
- Verify file ownership before previews, uploads, updates, or deletion.
- Add audit records for admin decisions/status changes where supported by Stage 03 fields.

## 8. Database Requirements

Use Stage 03 collections only:

- `users` — role/account status updates on approval.
- `sellerapplications` — applicant, store details, status, admin decision, rejection reason, timestamps.
- `products` — seller ID, metadata, pricing, private storage identifier, approval status, rejection reason, sales/rating aggregates, timestamps.
- `reviews` and `payments` — do not modify from seller UI/APIs.

Category rule:
- “Active categories dynamically” must be served from a server-side configuration/enum or existing product category taxonomy.
- Do **not** create a new `categories` business collection unless the original assignment explicitly requires it; record the interpretation/ambiguity in docs.
- If additional fields are needed (for example upload metadata or category config), embed them in existing records or config and document them; do not silently add a business collection.

## 9. Security Requirements

- Validate file extension, MIME type, and size server-side and at upload boundary.
- Store files privately; never expose raw private storage URLs.
- Verify product/file ownership on every seller operation.
- Prevent mass assignment of `sellerId`, `ownerId`, `approvalStatus`, `totalSales`, `averageRating`, and commission fields.
- Block seller status transitions to approved.
- Use Stage 04 role middleware and active-account checks.
- Return safe errors; log detailed errors server-side.
- Use environment variables for storage credentials/buckets.

## 10. UI/UX Requirements

- Premium, cinematic, minimal, modern, consistent, responsive, accessible.
- Application status is obvious and explains next steps.
- Product status badges and rejection reasons are readable.
- Upload progress and previews are clear and cancelable where practical.
- Destructive actions require confirmation dialogs.
- Empty product list guides sellers to add their first product.
- All forms have inline validation and accessible error messages.

## 11. API Routes (Stage 06)

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| POST | `/api/v1/seller-applications` | Yes | Buyer | Submit application | One active/pending application rule |
| GET | `/api/v1/seller-applications/me` | Yes | Buyer/Seller | View own application status | Ownership enforced |
| GET | `/api/v1/admin/seller-applications` | Yes | Admin | List applications | Filter by status |
| GET | `/api/v1/admin/seller-applications/:applicationId` | Yes | Admin | Application detail | Audit-friendly |
| PATCH | `/api/v1/admin/seller-applications/:applicationId/approve` | Yes | Admin | Approve application | Role change server-side |
| PATCH | `/api/v1/admin/seller-applications/:applicationId/reject` | Yes | Admin | Reject application | Reason required |
| GET | `/api/v1/categories` | Yes | Seller/Admin | Active categories | Config/enum, not a new collection |
| POST | `/api/v1/uploads/product-file` | Yes | Seller | Prepare/confirm private product file upload | Validate type/size; private key only |
| POST | `/api/v1/uploads/product-images` | Yes | Seller | Prepare/confirm thumbnail/preview uploads | Private or controlled storage |
| POST | `/api/v1/uploads/confirm` | Yes | Seller | Confirm upload and register metadata | Verify ownership/key |
| GET | `/api/v1/sellers/me` | Yes | Seller | Own seller profile | Populated after approval |
| PATCH | `/api/v1/sellers/me` | Yes | Seller | Update own seller profile | Whitelisted fields |
| POST | `/api/v1/seller/products` | Yes | Seller | Create product | New status is `pending` |
| GET | `/api/v1/seller/products` | Yes | Seller | List own products | Search/filter/pagination |
| GET | `/api/v1/seller/products/:productId` | Yes | Seller | Own product detail | Ownership enforced |
| PATCH | `/api/v1/seller/products/:productId` | Yes | Seller | Update own product | Important changes reset to `pending` |
| PATCH | `/api/v1/seller/products/:productId/archive` | Yes | Seller | Archive product | Prefer soft-delete |
| DELETE | `/api/v1/seller/products/:productId` | Yes | Seller | Permanent delete product | Confirmation and ownership required |
| GET | `/api/v1/admin/products` | Yes | Admin | List all products | Moderation view |
| PATCH | `/api/v1/admin/products/:productId/status` | Yes | Admin | Approve/reject/moderate product | Rejection reason required when rejected |

## 12. Web Routes / Pages (Stage 06)

| Route | Access | Purpose | Key UI/Behavior Requirements |
|---|---|---|---|
| `/become-seller` | Authenticated Buyer only | Apply to become a seller | Application form; no Seller Dashboard access while pending/rejected |
| `/become-seller/status` | Authenticated applicant | View application status | Pending/approved/rejected state, rejection reason, next steps |
| `/dashboard/seller/products` | Seller | My products table | Name, category, price, sales, rating, status, created date, search/filter/pagination |
| `/dashboard/seller/products/add` | Seller | Add product | Full product form with dynamic categories, uploads, previews, progress |
| `/dashboard/seller/products/[productId]` | Seller | Product detail | Own product only; status/rejection reason; safe actions |
| `/dashboard/seller/products/[productId]/edit` | Seller | Update product | Whitelisted editable fields; important changes reset to pending |
| `/seller/apply` | Authenticated (legacy) | Old application path | Redirect to `/become-seller` |
| `/seller/application-status` | Authenticated (legacy) | Old status path | Redirect to `/become-seller/status` |
| `/dashboard/seller/products/new` | Seller (legacy) | Old add-product path | Redirect to `/dashboard/seller/products/add` |

## 13. API Integration Requirements

- Use real APIs for applications, status, categories, uploads, products, and admin decisions.
- Do not use fake categories, fake uploads, fake approvals, or hardcoded product lists.
- Upload flow must be coordinated with backend authorization and private storage.
- Session/role data comes from Stage 04; never from client input.
- Admin APIs may be consumed by future Stage 10 UI; do not build that UI here.

## 14. Testing Requirements

Perform and record:

- [ ] Buyer can submit one application and duplicate pending application is blocked.
- [ ] Buyer can view own application status.
- [ ] Pending/rejected applicants cannot access Seller Dashboard/APIs.
- [ ] Admin can approve application; buyer role becomes seller backend-side.
- [ ] Admin can reject application with required reason.
- [ ] Active categories load dynamically from backend.
- [ ] Product submission validates all required fields.
- [ ] File extension/MIME/size validation works.
- [ ] Upload progress/preview/cancellation behaves as documented.
- [ ] Files are stored privately; raw private URLs are never exposed.
- [ ] New products start as `pending`.
- [ ] Seller can list/search/filter/paginate own products.
- [ ] Seller cannot access another seller’s products/files.
- [ ] Seller cannot approve own product or change protected fields.
- [ ] Important product edits reset product to `pending`.
- [ ] Admin product approval/rejection records decision/reason/status.
- [ ] Archive/delete require ownership and confirmation behavior.
- [ ] No new business collection was introduced for categories/uploads.

## 15. Acceptance Criteria

1. Buyers can submit applications.
2. Admins can approve/reject applications.
3. Approved users become Sellers through backend role change.
4. Sellers can submit products with private digital files.
5. Products remain Pending until approval.
6. Sellers cannot modify ownership or approval permissions.
7. Private product files are never publicly accessible.
8. Sellers only access their own products/files.
9. Rejection reasons are visible to sellers.
10. Admin APIs record decisions and status changes.
11. No cart/checkout/dashboard/AI business logic was implemented prematurely.
12. No extra business collection was silently introduced.

## 16. Documentation Update Instructions

After implementation (future), update:

- `../PROJECT_STATUS.md` — Stage 06 status, summary, tests, issues.
- `../REQUIREMENTS_CHECKLIST.md` — seller management/application/product/security items.
- `../segments/api/REQUIREMENTS.md` — Stage 06 API requirements.
- `../segments/api/ROUTES.md` — application/category/upload/product/admin routes.
- `../segments/web/REQUIREMENTS.md` — Stage 06 frontend requirements.
- `../segments/web/ROUTES.md` and `../segments/web/PAGES.md` — canonical and legacy seller routes.
- Stage 03 schema/collection decision notes if any non-collection fields are added.

## 17. Expected Completion Report

Provide a report containing:

- Stage: `06 - Seller Applications and Product Management`
- Status: Completed / Blocked / Partially Completed
- Files created/modified (paths)
- Seller application workflow summary
- Role promotion behavior and backend safeguards
- Upload/storage strategy and privacy notes
- Product submission/update/archive/delete summary
- Category strategy and confirmation that no new business collection was added
- Admin API summary and recorded decision fields
- Security checks performed
- Tests performed with results
- Outstanding issues/assumptions
- Confirmation that no payments, dashboards, or AI features were implemented
