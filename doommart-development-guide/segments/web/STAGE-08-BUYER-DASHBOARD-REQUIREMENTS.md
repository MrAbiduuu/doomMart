# Stage 08 Requirements — Buyer Dashboard (Web Segment)

> Documentation-only. No application code should be created by this document.

## Source

- Stage prompt: `../../stages/08-buyer-dashboard.md`
- Global rules: `../../AGENTS.md`

## Scope

Implement the complete responsive Buyer Dashboard using real buyer-scoped APIs.

## Web Requirements (Stage 08)

- [ ] Dashboard layout: sidebar, topbar, profile section, page title, breadcrumb, mobile nav, DoomMart theme.
- [ ] Only authenticated active Buyers can access buyer dashboard pages.
- [ ] Overview: dynamic stats (purchases, amount spent, downloadable products, reviews), recent purchases/downloads, quick links, recent activity.
- [ ] Purchases: paginated table with order ID, date, products, total, payment/order status, actions.
- [ ] Order details and transaction details from backend records.
- [ ] Reviews: list/create/update/delete/filter own reviews linked to products.
- [ ] Review eligibility enforced by backend: purchased, one per product, no self-review by seller.
- [ ] Profile: display/update permitted fields only.
- [ ] Downloads: purchased products only, purchase info, authorized short-lived links, error states.
- [ ] UI states: skeletons, empty purchases, empty reviews, download errors, success toasts, confirmation dialogs, responsive tables.

## Web Routes & Pages (Stage 08)

| Route | Access | Purpose |
|---|---|---|
| `/dashboard/buyer` | Active Buyer | Overview |
| `/dashboard/buyer/purchases` | Active Buyer | Purchase history |
| `/dashboard/buyer/purchases/[orderId]` | Active Buyer | Order/transaction detail |
| `/dashboard/buyer/reviews` | Active Buyer | Review management |
| `/dashboard/buyer/downloads` | Active Buyer | Secure downloads |
| `/dashboard/buyer/profile` | Active Buyer | Profile settings |
| `/dashboard/buyer/orders` | Legacy | Redirect to `/purchases` |
| `/dashboard/buyer/orders/[orderId]` | Legacy | Redirect to `/purchases/[orderId]` |

## Explicit Non-Goals

- No seller/admin dashboard screens.
- No AI recommendations.
- No hardcoded dashboard data.
