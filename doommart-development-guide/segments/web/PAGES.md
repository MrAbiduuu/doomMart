# Web Pages (Planned)

This file lists the planned **Next.js pages/screens** for DoomMart. It is documentation-only (no code).

> Use with `ROUTES.md` (paths/access) and `REQUIREMENTS.md` (behavior requirements). Follow root `../../AGENTS.md`.

## Public Pages

| Page | Route | Access | Purpose | Key Sections / UI Elements |
|---|---|---|---|---|
| Home / Landing | `/` | Public | Introduce DoomMart and drive discovery | Cinematic hero, search, featured/trending/recent products, featured creators, genuine reviews, Why Choose DoomMart, How It Works, Become a Seller CTA |
| Explore Products | `/explore` | Public | Browse/search/filter/sort/paginate approved products | URL-driven search/filters/sort/pagination, product grid/cards, empty/error states |
| Product Detail | `/products/[id]` | Public | View a single product and purchase | Gallery/preview, full description, price/discount, seller link, rating, verified reviews, file type/size, tags, Buy Now/Add to Cart auth gate |
| Creator Profile | `/creators/[id]` | Public | View public seller/creator profile | Profile image, display name, public bio, approved product listings |
| About | `/about` | Public | Brand/story page | Complete responsive content layout |
| Contact | `/contact` | Public | Contact information/mechanism | Config-driven contact details/social links; no fake support claims |
| Privacy Policy | `/privacy` | Public | Privacy policy | Complete responsive policy layout |
| Terms and Conditions | `/terms` | Public | Terms | Complete responsive terms layout |
| Product Detail (Slug, optional) | `/products/slug/[slug]` | Public | SEO-friendly product detail | Same as product detail; canonical/redirect rules documented |
| Legacy Marketplace Alias | `/marketplace` | Public (legacy) | Redirect old path | Redirect to `/explore`; no duplicate UI |
| Legacy Seller Alias | `/sellers/[sellerId]` | Public (legacy) | Redirect old path | Redirect to `/creators/[id]` equivalent; no duplicate UI |
| Unauthorized | `/unauthorized` | Public | Access denied feedback | 403-style message, sign-in link, back/home actions |
| Not Found | Next.js not-found (`/404` equivalent) | Public | Missing page handling | Branded 404 message, navigation links |

## Auth Pages

| Page | Route | Access | Purpose | Key Sections / UI Elements |
|---|---|---|---|---|
| Sign In | `/sign-in` | Public (redirect if authed) | Authenticate user | Email/password or configured auth methods, validation errors, forgot/help links (if supported) |
| Sign Up | `/sign-up` | Public (redirect if authed) | Create account | Registration form, validation, auth provider options (if configured) |
| Auth Callback (if needed) | `/auth/callback` | Public/Auth | Complete auth flow | Loading/processing state, safe redirect |
| Sign Out (action/page) | `/sign-out` | Authenticated | End session | Confirmation/loading, redirect to home/sign-in |

## Cart & Checkout Pages

| Page | Route | Access | Purpose | Key Sections / UI Elements |
|---|---|---|---|---|
| Cart | `/cart` | Authenticated Buyer | Review selected products | Approved products, update/remove, subtotal/discounts/final amount, checkout CTA |
| Checkout | `/checkout` | Authenticated Buyer | Confirm order and start payment | Server-verified summary, pay button, backend-created Stripe Checkout handoff |
| Payment Success | `/payment/success` | Authenticated Buyer | Success result | Real status from Express, pending/paid state, order/download access when verified |
| Payment Failed | `/payment/failed` | Authenticated Buyer | Failed result | Real status from Express, retry/return actions |
| Payment Cancelled | `/payment/cancelled` | Authenticated Buyer | Cancelled result | Real status from Express, cart preserved when appropriate |
| Legacy Checkout Success | `/checkout/success` | Authenticated (legacy) | Redirect | Redirect to `/payment/success` |
| Legacy Checkout Cancel | `/checkout/cancel` | Authenticated (legacy) | Redirect | Redirect to `/payment/cancelled` |

Cart strategy is authenticated-buyer cart only (resolved in Stage 07).

## Buyer Dashboard Pages

| Page | Route | Access | Purpose | Key Sections / UI Elements |
|---|---|---|---|---|
| Buyer Overview | `/dashboard/buyer` | Active Buyer | Buyer account snapshot | Dynamic stats (purchases, amount spent, downloadable products, reviews), recent purchases/downloads, quick links, recent activity |
| Buyer Purchases | `/dashboard/buyer/purchases` | Active Buyer | Purchase history | Paginated table with order ID, date, products, total, payment/order status, actions |
| Buyer Purchase Detail | `/dashboard/buyer/purchases/[orderId]` | Active Buyer | Order/transaction details | Own order only, product snapshots, verified payment info |
| Buyer Reviews | `/dashboard/buyer/reviews` | Active Buyer | Review management | Own reviews, create/update/delete, filters, product links, eligibility |
| Buyer Downloads | `/dashboard/buyer/downloads` | Active Buyer | Access purchased files | Paid owned products only, purchase info, authorized short-lived download actions |
| Buyer Profile | `/dashboard/buyer/profile` | Active Buyer | Manage profile | Name, email, image, phone, bio (permitted fields only) |
| Legacy Buyer Orders | `/dashboard/buyer/orders` | Legacy | Redirect | Redirect to `/dashboard/buyer/purchases` |
| Legacy Buyer Order Detail | `/dashboard/buyer/orders/[orderId]` | Legacy | Redirect | Redirect to `/dashboard/buyer/purchases/[orderId]` |

## Seller Pages

| Page | Route | Access | Purpose | Key Sections / UI Elements |
|---|---|---|---|---|
| Become a Seller | `/become-seller` | Authenticated Buyer only | Submit seller application | Application form, requirements info, duplicate pending guard, status feedback |
| Application Status | `/become-seller/status` | Authenticated applicant | Track application | Status badge, rejection reason, next actions |
| Legacy Seller Apply | `/seller/apply` | Authenticated (legacy) | Redirect | Redirect to `/become-seller` |
| Legacy Application Status | `/seller/application-status` | Authenticated (legacy) | Redirect | Redirect to `/become-seller/status` |
| Seller Overview | `/dashboard/seller` | Approved active Seller | Seller performance snapshot | Stats cards (products/status/sales/earnings/rating), monthly sales/earnings charts, best sellers, recent sales, approval activity |
| Seller Products | `/dashboard/seller/products` | Approved active Seller | Manage products | Table with name/category/price/sales/rating/status/created date, search/filter/pagination |
| Seller Add Product | `/dashboard/seller/products/add` | Approved active Seller | Create product | Reuse Stage 06 form; dynamic categories, private uploads, progress/previews, pending confirmation |
| Seller Product Detail | `/dashboard/seller/products/[productId]` | Approved active Seller | View own product | Public/private fields, rejection reason, safe actions |
| Seller Edit Product | `/dashboard/seller/products/[productId]/edit` | Approved active Seller | Edit existing product | Whitelisted form, important changes reset to pending |
| Seller Sales | `/dashboard/seller/sales` | Approved active Seller | Verified paid sales | Order ID, product, date, quantity, gross, 10% commission, 90% net; date/product filters, pagination |
| Seller Earnings | `/dashboard/seller/earnings` | Approved active Seller | Financial performance | Gross/commission/estimated net, earnings history, monthly Recharts chart; no payouts |
| Seller Reviews | `/dashboard/seller/reviews` | Approved active Seller | Customer feedback on own products | Read-only list, product/rating filters, reviewer/product info, review date |
| Seller Profile | `/dashboard/seller/profile` | Approved active Seller | Manage seller/store profile | Permitted fields (image, bio, phone, contact, store description), public profile preview |
| Legacy Add Product | `/dashboard/seller/products/new` | Seller (legacy) | Redirect | Redirect to `/dashboard/seller/products/add` |
| Legacy Seller Orders | `/dashboard/seller/orders` | Seller (legacy) | Redirect | Redirect to `/dashboard/seller/sales` |
| Legacy Seller Analytics | `/dashboard/seller/analytics` | Seller (legacy) | Redirect | Redirect to `/dashboard/seller/earnings` |

## Admin Dashboard Pages

| Page | Route | Access | Purpose | Key Sections / UI Elements |
|---|---|---|---|---|
| Admin Overview | `/dashboard/admin` | Active Admin | Platform snapshot | Aggregated metrics (users/sellers/buyers/products/pending/orders/verified revenue), monthly sales/revenue, registration stats, category distribution charts |
| Admin Users | `/dashboard/admin/users` | Active Admin | Manage users | Table (name/email/role/status/date), search/filter, details, role/block/unblock with confirmation |
| Admin Seller Applications | `/dashboard/admin/sellers` | Active Admin | Review seller requests | Canonical applications queue, detail view, approve/reject with reason |
| Admin Products | `/dashboard/admin/products` | Active Admin | Moderate products | All statuses, table (name/seller/category/price/status/date), approve/reject/archive/delete, approval history |
| Admin Orders | `/dashboard/admin/orders` | Active Admin | Monitor orders | Order ID/buyer email search, status filter, pagination, order/transaction details; no manual paid marking |
| Admin Payments | `/dashboard/admin/payments` | Active Admin | Monitor payments | Transaction ID search, status filter, safe Stripe validation details |
| Admin Reviews | `/dashboard/admin/reviews` | Active Admin | Moderate reviews | Reviewer/product/rating/comment/date, filters, remove with moderation reason/history |
| Admin Audit Logs (optional) | `/dashboard/admin/audit` | Active Admin (if logging exists) | Review sensitive actions | Audit table, actor/action/target/time/reason filters |
| Legacy Seller Applications | `/dashboard/admin/seller-applications` | Legacy | Redirect | Redirect to `/dashboard/admin/sellers` |

## Internal / Stage 02 Verification Page

| Page | Route | Access | Purpose | Key Sections / UI Elements |
|---|---|---|---|---|
| Design System Preview | `/design-system` | Internal/dev-only (non-public product page) | Verify Stage 02 design system implementation | Color tokens, typography scale, buttons/inputs/selects, product card, badges, avatar, modal/dialog, tooltip, pagination, table, tabs, breadcrumb, skeletons, empty/error states, toasts, layout shells, snowfall demo |
| AI Recommendations | `/ai/recommendations` | Public or authenticated (documented) | AI-assisted product discovery | Query input, suggested example prompts, loading animation, real product cards, product detail links, empty/error/retry states, AI suggestion label |

## Stage 03 (Database & Backend Architecture) Pages

- No new pages in Stage 03 (backend architecture/database design stage).
- Preserve Stage 02 design preview only.

## Stage 04 (Authentication & RBAC) Pages

| Page | Route | Access | Purpose | Key Sections / UI Elements |
|---|---|---|---|---|
| Login | `/sign-in` | Public (redirect if authenticated) | Email/password and Google login | Auth form, validation/errors, success feedback, safe callback URL handling |
| Registration | `/sign-up` | Public (redirect if authenticated) | Create buyer account | Name, email, profile image URL/upload path, password, no role selector |
| Auth Callback | `/auth/callback` | Public/Auth system | Handle social/callback return | Loading state, safe redirect |
| Sign Out | `/sign-out` | Authenticated | End session | Logout action/confirmation, redirect |
| Unauthorized | `/unauthorized` | Public | Access denied | Role/blocked account messaging |
| Dashboard Redirect Hub | `/dashboard` | Authenticated | Role-aware redirect | Session loading, redirect to role dashboard; no business content |

## Stage 05 (Public Marketplace) Page Implementation Notes

- [ ] Public layout navbar/footer must be implemented across all public pages.
- [ ] All dynamic public sections must use real backend APIs; no fake products, ratings, reviews, or creators.
- [ ] Every data-driven public page must include loading skeleton, empty state, error state, retry, and responsive layout.
- [ ] Explore filters/sort/pagination must be URL-driven and work together on direct navigation and refresh.
- [ ] `/marketplace` and `/sellers/[sellerId]` are legacy redirects only; canonical pages are `/explore` and `/creators/[id]`.

## Stage 06 (Seller Management) Page Implementation Notes

- [ ] `/become-seller` is canonical for applications; `/become-seller/status` is canonical for status.
- [ ] `/dashboard/seller/products/add` is canonical for product submission; `[productId]` detail and `/edit` pages must enforce ownership.
- [ ] Pending/rejected applicants cannot access Seller Dashboard pages.
- [ ] Upload UI must show progress/previews and use private storage via backend APIs; raw private URLs are never displayed.
- [ ] Product tables must show status, rejection reason, sales, rating, and support search/filter/pagination.
- [ ] Legacy seller routes redirect to canonical paths; no duplicate UI.

## Stage 07 (Cart, Checkout & Stripe) Page Implementation Notes

- [ ] `/cart` and `/checkout` are authenticated Buyer only.
- [ ] Totals and discounts must come from Express; client values are display-only.
- [ ] Payment result pages fetch real order/payment status from Express and never trust query params.
- [ ] Download access appears only after backend verifies paid ownership.
- [ ] Legacy checkout result routes redirect to canonical `/payment/*` pages.

## Stage 08 (Buyer Dashboard) Page Implementation Notes

- [ ] Dashboard layout includes sidebar, topbar, profile section, page title, breadcrumb, mobile nav, DoomMart theme.
- [ ] Only authenticated active Buyers can access buyer dashboard pages; backend remains authoritative.
- [ ] Overview stats and recent activity must come from MongoDB aggregation over real records, not hardcoded values.
- [ ] All purchases, orders, payments, reviews, and downloads are scoped to the authenticated Buyer only.
- [ ] Review creation requires a verified paid purchase; one review per product; backend blocks duplicates and seller self-reviews.
- [ ] Downloads show only paid owned products and use backend-generated short-lived URLs.
- [ ] Profile updates are limited to permitted fields; role/status/auth identifiers cannot be changed.
- [ ] Legacy `/dashboard/buyer/orders` routes redirect to canonical purchase routes.

## Stage 09 (Seller Dashboard) Page Implementation Notes

- [ ] Only approved, active Sellers can access; pending/rejected applicants and buyers are blocked.
- [ ] Layout: sidebar, topbar, seller profile section, page title, breadcrumb, mobile nav, cards, tables, charts.
- [ ] All stats and charts use server-side MongoDB aggregation over real records; no full-collection client calculation.
- [ ] `/dashboard/seller/products/add` reuses Stage 06 submission; no duplicate product flow.
- [ ] Sales include only successfully paid transactions; pending/unapproved products cannot generate sales.
- [ ] Earnings show 10% commission / 90% net from verified sales; estimates clearly labeled; no payout automation.
- [ ] Seller reviews are read-only with product/rating filters and public-safe reviewer info.
- [ ] Profile updates are whitelisted; role/status/financial fields cannot change.
- [ ] Legacy `/dashboard/seller/analytics` and `/dashboard/seller/orders` redirect to canonical pages.

## Stage 10 (Admin Dashboard) Page Implementation Notes

- [ ] Only authenticated, active Admins can access; all other roles blocked by UI and backend.
- [ ] Overview metrics/charts come from real server-side MongoDB aggregation; verified revenue only.
- [ ] User management enforces exactly three roles and last-active-Admin protection; actions are audited.
- [ ] `/dashboard/admin/sellers` is canonical for applications; legacy `/dashboard/admin/seller-applications` redirects.
- [ ] Product moderation requires rejection reason and records approval history; no mutation of sales/ratings/commission.
- [ ] Orders/payments are read-only for status; Admins never manually mark orders paid; no sensitive card/credential data.
- [ ] Review removal requires a moderation reason and records history.
- [ ] Audit page appears only if audit storage exists; mechanism documented without a new business collection.

## Stage 11 (AI & Advanced Challenges) Page Implementation Notes

- [ ] `/ai/recommendations` provides query input, example prompts, loading, real recommendation cards, detail links, empty/error/retry states.
- [ ] Recommendations are clearly labeled as AI suggestions and use only real approved marketplace products.
- [ ] Inline AI sections on `/explore` and `/products/[id]` degrade gracefully without blocking browsing.
- [ ] Search/filter/sort/pagination URL behavior and multi-page pagination are verified, not duplicated.
- [ ] No secrets or invented product data appear in the UI; optional features remain deferred unless documented and six-collection compliant.

## Shared Layout/Page Requirements

- [ ] Public layout: branded nav/footer, marketplace access, auth/cart actions.
- [ ] Dashboard layout: sidebar/topbar, role-aware navigation, sign-out.
- [ ] All pages use DoomMart theme tokens and consistent component styles.
- [ ] All data pages include loading, empty, error, and success states.
- [ ] All protected pages enforce role-aware access (with backend as final authority).