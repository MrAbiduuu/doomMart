# Stage 06 Requirements — Seller Applications & Product Management (Web Segment)

> Documentation-only. No application code should be created by this document.

## Source

- Stage prompt: `../../stages/06-seller-management.md`
- Global rules: `../../AGENTS.md`

## Scope

Build seller application, application status, product submission, product management, upload progress/preview, and editing interfaces using Stage 02 design system and real backend APIs.

## Web Requirements (Stage 06)

### Seller Application
- [ ] `/become-seller`: only authenticated Buyers can apply.
- [ ] Form fields: store name, store description, contact information, additional store details.
- [ ] Prevent duplicate pending submission in UI; backend enforces final rule.
- [ ] `/become-seller/status`: show pending/approved/rejected and rejection reason.
- [ ] Pending/rejected applicants cannot access Seller Dashboard.

### Product Submission
- [ ] `/dashboard/seller/products/add`: full product form with required fields.
- [ ] Load active categories dynamically from API.
- [ ] Validate required fields, prices, discount rules, file type/size.
- [ ] Show upload progress, previews, and cancellation where practical.
- [ ] New products are pending; show confirmation.

### My Products
- [ ] `/dashboard/seller/products`: table with name, category, price, sales, rating, approval status, created date.
- [ ] Status filter, search, pagination.
- [ ] Product detail, update, archive, delete.
- [ ] Important edits reset to pending; display rejection reason.

### UX
- [ ] Confirmation dialogs for destructive actions.
- [ ] Sonner success/error notifications.
- [ ] Skeletons, empty states, error states, retry.
- [ ] Responsive mobile/tablet/desktop layouts.

## Web Routes & Pages (Stage 06)

| Route | Access | Purpose |
|---|---|---|
| `/become-seller` | Authenticated Buyer | Application submission |
| `/become-seller/status` | Authenticated applicant | Application status |
| `/dashboard/seller/products` | Seller | My products |
| `/dashboard/seller/products/add` | Seller | Add product |
| `/dashboard/seller/products/[productId]` | Seller | Product detail |
| `/dashboard/seller/products/[productId]/edit` | Seller | Product edit |
| `/seller/apply` | Authenticated legacy | Redirect to `/become-seller` |
| `/seller/application-status` | Authenticated legacy | Redirect to `/become-seller/status` |
| `/dashboard/seller/products/new` | Seller legacy | Redirect to `/dashboard/seller/products/add` |

## Explicit Non-Goals

- No admin dashboard UI (Stage 10).
- No cart/checkout/payments (Stage 07).
- No seller financial analytics (Stage 09).
- No fake categories/uploads/products/approvals.
