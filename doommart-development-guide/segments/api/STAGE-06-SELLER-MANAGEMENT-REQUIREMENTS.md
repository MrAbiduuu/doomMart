# Stage 06 Requirements — Seller Applications & Product Management (API Segment)

> Documentation-only. No application code should be created by this document.

## Source

- Stage prompt: `../../stages/06-seller-management.md`
- Global rules: `../../AGENTS.md`

## Scope

Implement seller onboarding, private product uploads, seller product management, and admin moderation APIs using Stage 03 collections and Stage 04 RBAC.

## API Requirements (Stage 06)

### Seller Applications
- [ ] Only authenticated Buyers can apply.
- [ ] Application fields: store name, store description, contact information, additional necessary store details.
- [ ] Statuses: pending, approved, rejected.
- [ ] Prevent duplicate pending applications.
- [ ] Buyers can view own status.
- [ ] Pending/rejected applicants cannot access Seller Dashboard APIs.
- [ ] Only Admin can approve/reject.
- [ ] Approval changes Buyer role to Seller backend-side.
- [ ] Rejection requires reason.
- [ ] Record admin decision, decision timestamp, reason, and status changes.

### Categories & Uploads
- [ ] Serve active categories dynamically from config/enum or existing taxonomy; do not add a `categories` business collection unless original assignment requires it.
- [ ] Validate file extensions, MIME types, and size limits.
- [ ] Use private S3-compatible storage.
- [ ] Store storage identifiers/keys, not public URLs.
- [ ] Verify upload permissions and file ownership.
- [ ] Support upload progress/confirmation flow and cancellation where practical.

### Products
- [ ] Seller creates products with `pending` approval status.
- [ ] Seller can list/detail/update/archive/delete only own products.
- [ ] Important product changes reset status to `pending`.
- [ ] Display rejection reasons to owning seller.
- [ ] Validate prices and discount rules.
- [ ] Prevent mass assignment of sellerId, approvalStatus, sales, rating, commission.
- [ ] Admin can list/moderate products and approve/reject with reason.

## API Routes (Stage 06)

| Method | Route | Auth | Role | Purpose |
|---|---|---|---|---|
| POST | `/api/v1/seller-applications` | Yes | Buyer | Submit application |
| GET | `/api/v1/seller-applications/me` | Yes | Buyer/Seller | Own status |
| GET | `/api/v1/admin/seller-applications` | Yes | Admin | List applications |
| GET | `/api/v1/admin/seller-applications/:applicationId` | Yes | Admin | Detail |
| PATCH | `/api/v1/admin/seller-applications/:applicationId/approve` | Yes | Admin | Approve + role change |
| PATCH | `/api/v1/admin/seller-applications/:applicationId/reject` | Yes | Admin | Reject + reason |
| GET | `/api/v1/categories` | Yes | Seller/Admin | Active categories |
| POST | `/api/v1/uploads/product-file` | Yes | Seller | Private product file upload |
| POST | `/api/v1/uploads/product-images` | Yes | Seller | Thumbnail/preview upload |
| POST | `/api/v1/uploads/confirm` | Yes | Seller | Confirm and register metadata |
| GET | `/api/v1/sellers/me` | Yes | Seller | Own seller profile |
| PATCH | `/api/v1/sellers/me` | Yes | Seller | Update own seller profile |
| POST | `/api/v1/seller/products` | Yes | Seller | Create product (pending) |
| GET | `/api/v1/seller/products` | Yes | Seller | List own products |
| GET | `/api/v1/seller/products/:productId` | Yes | Seller | Own product detail |
| PATCH | `/api/v1/seller/products/:productId` | Yes | Seller | Update own product |
| PATCH | `/api/v1/seller/products/:productId/archive` | Yes | Seller | Archive own product |
| DELETE | `/api/v1/seller/products/:productId` | Yes | Seller | Delete own product |
| GET | `/api/v1/admin/products` | Yes | Admin | List all products |
| PATCH | `/api/v1/admin/products/:productId/status` | Yes | Admin | Moderate product status |

## Database Constraints

- Use only Stage 03 business collections.
- Embed upload/storage identifiers in product records.
- No new business collection for categories/uploads without verification.

## Explicit Non-Goals

- No cart/checkout/payments (Stage 07).
- No buyer/admin dashboard UI (Stages 08/10).
- No seller analytics (Stage 09).
- No AI features (Stage 11).
