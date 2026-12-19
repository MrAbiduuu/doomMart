# Stage 10 Requirements — Admin Dashboard & Platform Management (Web Segment)

> Documentation-only. No application code should be created by this document.

## Source

- Stage prompt: `../../stages/10-admin-dashboard.md`
- Global rules: `../../AGENTS.md`

## Scope

Implement the complete Admin Dashboard using real APIs for platform analytics and all management/moderation screens, with backend-enforced RBAC and auditable actions.

## Web Requirements (Stage 10)

### Layout
- [ ] Responsive sidebar, topbar, admin profile, overview, page headings, breadcrumbs, tables, charts, confirmation dialogs, search/filter controls.
- [ ] Only authenticated, active Admins can access; all other roles blocked.

### Overview `/dashboard/admin`
- [ ] Stats: total users/sellers/buyers/products, pending approvals, total orders, verified gross revenue.
- [ ] Charts: monthly sales, monthly revenue, user registrations, product category distribution.
- [ ] All values from real server-side aggregation; no fake counters.

### Users `/dashboard/admin/users`
- [ ] Table: name, email, role, status, registration date.
- [ ] View details, change role, block, unblock with confirmation dialogs.
- [ ] Exactly three roles; UI reflects backend-validated transitions; last-admin protection respected.

### Seller Applications `/dashboard/admin/sellers`
- [ ] Table: applicant, store name/description, date, status.
- [ ] View/approve/reject; rejection reason required.
- [ ] Approval uses backend role change to Seller.
- [ ] Legacy `/dashboard/admin/seller-applications` redirects here.

### Products `/dashboard/admin/products`
- [ ] Filter pending/approved/rejected/archived; table with name, seller, category, price, status, date.
- [ ] View/approve/reject/archive/delete; rejection reason required; approval history visible.

### Orders `/dashboard/admin/orders`
- [ ] Table with order ID, buyer, products, total, payment/order status, date.
- [ ] Search by order ID and buyer email; status filter; pagination; order/transaction details.
- [ ] No UI to manually mark orders paid.

### Payments `/dashboard/admin/payments`
- [ ] Table with transaction ID, order ID, buyer, gateway, amount, status, validation date.
- [ ] Transaction ID search; status filter; safe Stripe validation details.
- [ ] No sensitive credentials or card data displayed.

### Reviews `/dashboard/admin/reviews`
- [ ] Reviewer/product/rating/comment/date; product/rating/status filters.
- [ ] View/remove with moderation reason; moderation history visible.
- [ ] No editing of review content by Admin.

### Audit `/dashboard/admin/audit`
- [ ] If audit storage exists, show actor/action/target/time/reason with filters.

### UI States
- [ ] Skeletons, empty states, error states, retry, responsive tables/cards, Sonner feedback.

## Web Routes & Pages (Stage 10)

| Route | Access | Purpose |
|---|---|---|
| `/dashboard/admin` | Active Admin | Overview |
| `/dashboard/admin/users` | Active Admin | User management |
| `/dashboard/admin/sellers` | Active Admin | Seller applications (canonical) |
| `/dashboard/admin/products` | Active Admin | Product moderation |
| `/dashboard/admin/orders` | Active Admin | Order management |
| `/dashboard/admin/payments` | Active Admin | Payment management |
| `/dashboard/admin/reviews` | Active Admin | Review moderation |
| `/dashboard/admin/audit` | Active Admin | Audit log (if storage exists) |
| `/dashboard/admin/seller-applications` | Legacy | Redirect to `/dashboard/admin/sellers` |

## Explicit Non-Goals

- No Gemini AI features (Stage 11).
- No final testing/security audit/deployment work (Stage 12).
- No payout automation or manual payment status changes.
