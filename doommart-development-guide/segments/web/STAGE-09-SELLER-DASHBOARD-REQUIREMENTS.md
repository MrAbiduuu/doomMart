# Stage 09 Requirements — Seller Dashboard & Financial Analytics (Web Segment)

> Documentation-only. No application code should be created by this document.

## Source

- Stage prompt: `../../stages/09-seller-dashboard.md`
- Global rules: `../../AGENTS.md`

## Scope

Implement the complete approved-Seller-only dashboard using real APIs and MongoDB-aggregated data, including overview charts, connected product management, verified sales, 10%/90% earnings, read-only seller reviews, and profile/store settings.

## Web Requirements (Stage 09)

### Layout
- [ ] Responsive sidebar, topbar, seller profile section, page title, breadcrumb, mobile nav.
- [ ] Dashboard cards, data tables, and charts using Stage 02 components.
- [ ] Only approved, active Sellers can access; pending/rejected applicants remain blocked.

### Overview `/dashboard/seller`
- [ ] Stats: total/approved/pending/rejected products, total sales, estimated earnings, average product rating.
- [ ] Monthly Sales Chart, Monthly Earnings Chart, Best-Selling Products, Recent Sales, Product Approval Activity.
- [ ] All values from real aggregation data; no fake counters or client-side full-collection calculations.

### Products & Add Product
- [ ] `/dashboard/seller/products`: listing, search, status filters, pagination, view/edit/archive/delete; own products only.
- [ ] `/dashboard/seller/products/add`: reuse Stage 06 submission with dynamic categories, accurate upload progress, file validation, pending status.

### Sales `/dashboard/seller/sales`
- [ ] Paid transactions only; columns: order ID, product, purchase date, quantity, gross sale, commission, net earnings.
- [ ] Date/product filters, pagination, sale details.

### Earnings `/dashboard/seller/earnings`
- [ ] Total gross sales, platform commission, estimated net earnings, earnings history, monthly earnings chart.
- [ ] 10% commission / 90% net from verified sales; no payout automation; estimates clearly labeled.

### Reviews `/dashboard/seller/reviews`
- [ ] Read-only reviews on seller's own products; product/rating filters; reviewer/product info and review date.
- [ ] No edit/delete actions for customer reviews.

### Profile `/dashboard/seller/profile`
- [ ] Permitted updates: profile image, bio, phone, contact info, store description.
- [ ] Display public seller profile and approved product listings.

### UI States
- [ ] Skeletons, empty states, error states, retry, responsive tables/cards, confirmation dialogs, Sonner feedback.

## Web Routes & Pages (Stage 09)

| Route | Access | Purpose |
|---|---|---|
| `/dashboard/seller` | Approved active Seller | Overview |
| `/dashboard/seller/products/add` | Approved active Seller | Add product (Stage 06 reuse) |
| `/dashboard/seller/products` | Approved active Seller | My products |
| `/dashboard/seller/sales` | Approved active Seller | Verified paid sales |
| `/dashboard/seller/earnings` | Approved active Seller | Earnings analytics |
| `/dashboard/seller/reviews` | Approved active Seller | Read-only seller reviews |
| `/dashboard/seller/profile` | Approved active Seller | Profile/store settings |
| `/dashboard/seller/analytics` | Legacy | Redirect to `/earnings` |
| `/dashboard/seller/orders` | Legacy | Redirect to `/sales` |

## Explicit Non-Goals

- No admin dashboard UI (Stage 10).
- No Gemini AI features (Stage 11).
- No payout/withdrawal UI.
- No duplicate product submission flow.
