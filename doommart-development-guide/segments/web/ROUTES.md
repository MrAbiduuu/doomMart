# Web Routes (Planned Requirements)

This document defines the **planned frontend (Next.js App Router) routes** for DoomMart. It is a documentation-only route map for future implementation.

> **No code is included.** Routes may be refined during implementation, but changes must preserve requirements, UX, accessibility, and RBAC in `../../AGENTS.md`.

## Conventions (For Future Implementation)

- **Framework:** Next.js App Router
- **Route groups:** Use route groups/layouts for public, auth, and dashboard areas as needed
- **Auth guard:** Protected pages require session-aware server/client guard patterns
- **RBAC:** UI guards complement (never replace) backend enforcement
- **States:** Every data-driven page must handle loading, empty, error, and success states
- **Design:** Follow DoomMart winter-apocalypse design identity

## Route Requirement Matrix

| Domain | Requirement Coverage | Primary Stages |
|---|---|---|
| Public/Marketplace | Homepage, catalog, product discovery | 02, 05 |
| Auth | Sign in/up/out and session-aware entry | 04 |
| Cart/Checkout | Cart management and Stripe Checkout handoff | 07 |
| Buyer Dashboard | Purchases, downloads, account | 08 |
| Seller Dashboard | Product/sales/analytics management | 06, 09 |
| Admin Dashboard | Moderation and platform management | 10 |
| AI Features | Recommendation UI surfaces | 11 |
| System/Legal/Support | Trust, errors, policy/support pages (optional but recommended) | 05, 12 |

## 1. Public Routes

| Route | Access | Purpose | Key UI/Behavior Requirements |
|---|---|---|---|
| `/` | Public | Homepage / landing page | Cinematic hero, search, featured/trending/recent products, featured creators, genuine reviews, content sections |
| `/explore` | Public | Explore/search/filter/sort/paginate products | URL-driven `q`, `category`, `minPrice`, `maxPrice`, `rating`, `fileType`, `sort`, `page`, `limit`; approved products only |
| `/products/[id]` | Public | Product detail page | Public media/details, verified reviews, seller link, Buy Now/Add to Cart with auth gate |
| `/creators/[id]` | Public | Creator profile | Public seller info and approved product listings only |
| `/about` | Public | About page | Complete responsive content layout |
| `/contact` | Public | Contact page | Config-driven contact details/mechanism; no fake support claims |
| `/privacy` | Public | Privacy Policy | Complete responsive policy layout |
| `/terms` | Public | Terms and Conditions | Complete responsive terms layout |
| `/marketplace` | Public (legacy alias) | Old planned catalog path | If retained, redirect to `/explore`; do not maintain duplicate catalog UI |
| `/products/slug/[slug]` | Public (optional) | SEO-friendly product detail | Canonical/redirect strategy documented if used |
| `/sellers/[sellerId]` | Public (optional legacy alias) | Old planned seller profile path | If retained, redirect to `/creators/[id]` equivalent; do not duplicate UI |

## 2. Auth Routes

| Route | Access | Purpose | Key UI/Behavior Requirements |
|---|---|---|---|
| `/sign-in` | Public (redirect if authed) | Sign-in page | Better Auth sign-in flow, error feedback, safe redirect handling |
| `/sign-up` | Public (redirect if authed) | Sign-up page | Better Auth sign-up flow, validation, terms/privacy acknowledgement if needed |
| `/auth/callback` | Public/Auth system | Auth callback/return route (if needed) | Supports provider/flow callbacks; no sensitive data in URL UI |
| `/sign-out` | Authenticated (or action endpoint) | Sign out action/page | Clear session and redirect safely |
| `/unauthorized` | Public | Access denied page | Friendly 403-style message and navigation options |

## 3. Cart & Checkout Routes

| Route | Access | Purpose | Key UI/Behavior Requirements |
|---|---|---|---|
| `/cart` | Authenticated Buyer | Shopping cart page | Approved products, update/remove, subtotal/discounts/final amount |
| `/checkout` | Authenticated Buyer | Checkout review/pay | Server-verified summary; backend-created Stripe Checkout Session |
| `/payment/success` | Authenticated Buyer | Payment success result | Fetch real status from Express; pending/paid state; no query-param proof |
| `/payment/failed` | Authenticated Buyer | Payment failure result | Fetch real status; retry/return actions |
| `/payment/cancelled` | Authenticated Buyer | Cancelled checkout result | Fetch real status; cart preserved when appropriate |
| `/checkout/success` | Authenticated (legacy) | Old success path | Redirect to `/payment/success` |
| `/checkout/cancel` | Authenticated (legacy) | Old cancel path | Redirect to `/payment/cancelled` |

## 4. Buyer Dashboard Routes

| Route | Access | Purpose | Key UI/Behavior Requirements |
|---|---|---|---|
| `/dashboard/buyer` | Active Buyer | Buyer dashboard overview | Dynamic stats, recent purchases/downloads, quick links, recent activity |
| `/dashboard/buyer/purchases` | Active Buyer | Purchase history | Paginated table, filters, status badges, actions |
| `/dashboard/buyer/purchases/[orderId]` | Active Buyer | Order/transaction detail | Own order only; product info and verified payment details |
| `/dashboard/buyer/reviews` | Active Buyer | Review management | Create/update/delete/filter own reviews |
| `/dashboard/buyer/downloads` | Active Buyer | Purchased downloads library | Paid owned products only, short-lived authorized links |
| `/dashboard/buyer/profile` | Active Buyer | Profile settings | Edit allowed profile fields, validation/feedback |
| `/dashboard/buyer/orders` | Legacy | Old purchase path | Redirect to `/dashboard/buyer/purchases` |
| `/dashboard/buyer/orders/[orderId]` | Legacy | Old order path | Redirect to `/dashboard/buyer/purchases/[orderId]` |

## 5. Seller Routes (Onboarding + Dashboard)

| Route | Access | Purpose | Key UI/Behavior Requirements |
|---|---|---|---|
| `/become-seller` | Authenticated Buyer only | Canonical seller application page | Application form, no Seller Dashboard access while pending/rejected |
| `/become-seller/status` | Authenticated applicant | Application status page | Pending/approved/rejected state, rejection reason, next steps |
| `/seller/apply` | Authenticated (legacy) | Old application path | Redirect to `/become-seller` |
| `/seller/application-status` | Authenticated (legacy) | Old status path | Redirect to `/become-seller/status` |
| `/dashboard/seller` | Approved active Seller | Seller dashboard overview | Aggregated stats, monthly sales/earnings charts, best sellers, recent sales, approval activity |
| `/dashboard/seller/products` | Approved active Seller | Product list/management | Table/cards, status filters, search, pagination |
| `/dashboard/seller/products/add` | Approved active Seller | Canonical create product page | Reuse Stage 06 form + private upload/preview/progress flow |
| `/dashboard/seller/products/[productId]` | Approved active Seller | Product detail page | Own product only; status/rejection reason; safe actions |
| `/dashboard/seller/products/[productId]/edit` | Approved active Seller | Edit product page | Whitelisted form, important changes reset to pending |
| `/dashboard/seller/sales` | Approved active Seller | Verified paid sales | Date/product filters, pagination, sale details |
| `/dashboard/seller/earnings` | Approved active Seller | Earnings analytics | 10%/90% from verified sales; monthly chart; no payouts |
| `/dashboard/seller/reviews` | Approved active Seller | Seller reviews | Read-only reviews on own products; product/rating filters |
| `/dashboard/seller/profile` | Approved active Seller | Profile/store settings | Whitelisted fields; public profile preview |
| `/dashboard/seller/products/new` | Seller (legacy) | Old create product path | Redirect to `/dashboard/seller/products/add` |
| `/dashboard/seller/analytics` | Seller (legacy) | Old analytics path | Redirect to `/dashboard/seller/earnings` |
| `/dashboard/seller/orders` | Seller (legacy) | Old sales path | Redirect to `/dashboard/seller/sales` |
| `/dashboard/seller/orders` | Seller | Seller order/sales list | Seller-scoped order items and statuses |
| `/dashboard/seller/analytics` | Seller | Financial analytics page | Recharts visualizations, date range filters |
| `/dashboard/seller/profile` | Seller | Seller profile/store settings | Public seller info and payout/contact fields (as defined) |

## 6. Admin Dashboard Routes

| Route | Access | Purpose | Key UI/Behavior Requirements |
|---|---|---|---|
| `/dashboard/admin` | Active Admin | Admin overview dashboard | Aggregated metrics/charts (users, products, orders, verified revenue) |
| `/dashboard/admin/users` | Active Admin | User management | Table, search/filter, role/block/unblock actions with audit |
| `/dashboard/admin/sellers` | Active Admin | Seller applications (canonical) | Approve/reject with reason; backend role change |
| `/dashboard/admin/products` | Active Admin | Product moderation/management | Status filters, approve/reject/archive/delete, approval history |
| `/dashboard/admin/orders` | Active Admin | Order management | ID/buyer email search, status filter, pagination, details |
| `/dashboard/admin/payments` | Active Admin | Payment management | Transaction search, status filter, safe Stripe validation details |
| `/dashboard/admin/reviews` | Active Admin | Review moderation | List/remove with moderation reason; history |
| `/dashboard/admin/audit` | Active Admin (if logging exists) | Audit/action logs | Actor/action/time/reason filters |
| `/dashboard/admin/seller-applications` | Legacy | Old application path | Redirect to `/dashboard/admin/sellers` |

## 7. AI Recommendation UI Surfaces (Route/Screen Placement)

| Route / Surface | Access | Purpose | Key UI/Behavior Requirements |
|---|---|---|---|
| `/ai/recommendations` | Public or authenticated (documented) | Dedicated AI recommendation interface | Query input, example prompts, loading, real product cards, detail links, empty/error/retry |
| `/explore` (AI module/section) | Public | Recommendations on browse page | Clearly labeled as AI suggestions; graceful fallback |
| `/products/[productId]` (related/recommended section) | Public | Related product recommendations | Non-blocking UI; fallback to non-AI related items |
| `/dashboard/buyer` (optional recommendations panel) | Buyer | Personalized recommendations | Uses safe user context; no sensitive prompt exposure |

## 8. System & Error Routes

| Route | Access | Purpose | Key UI/Behavior Requirements |
|---|---|---|---|
| `/not-found` (Next.js not-found) | Public | 404 page | Branded message and navigation back to explore/home |
| `/error` (segment error boundary) | Public/System | Runtime error boundary | Safe error UI, retry action where appropriate |
| `/maintenance` | Public (optional) | Maintenance/unavailable page | Optional for deployment windows |

## 9. Stage 02 (Design System) Route Requirements

| Route | Access | Purpose | Key UI/Behavior Requirements |
|---|---|---|---|
| `/design-system` | Internal/dev-only preview (non-public product page) | Verify design tokens, typography, components, layouts, and snowfall | Must render component previews/states only; no business data/API dependency; remove or protect before production if needed |

## 9A. Stage 03 (Database & Backend Architecture) Route Requirements

| Route | Access | Purpose | Key UI/Behavior Requirements |
|---|---|---|---|
| None new | - | Stage 03 is backend architecture/database design | Preserve Stage 02 UI only; no business pages or API-dependent routes in this stage |

## 9B. Stage 04 (Authentication & RBAC) Route Requirements

| Route | Access | Purpose | Key UI/Behavior Requirements |
|---|---|---|---|
| `/sign-in` | Public (redirect if authenticated) | Login page | Email/password + Google login, safe callback URL, errors/success feedback |
| `/sign-up` | Public (redirect if authenticated) | Registration page | Required fields, no role selection |
| `/auth/callback` | Public/Auth system | Social/callback return | Loading state, safe redirect |
| `/sign-out` | Authenticated | Logout action/page | Invalidate session, redirect safely |
| `/unauthorized` | Public | Access denied | Role/blocked account messaging |
| `/dashboard` | Authenticated | Role-aware redirect hub | Redirect by verified role; no business content yet |

## 9C. Stage 05 (Public Marketplace) Route Requirements

| Route | Access | Purpose | Key UI/Behavior Requirements |
|---|---|---|---|
| `/` | Public | Homepage | Dynamic hero/search/featured/trending/recent/creators/reviews/content sections from real APIs |
| `/explore` | Public | Explore products | URL-driven search/filters/sort/pagination; all params work together; approved products only |
| `/products/[id]` | Public | Product details | Full public info and verified reviews; purchase actions auth-gated |
| `/creators/[id]` | Public | Creator profile | Public seller info and approved products only |
| `/about` | Public | About | Complete responsive content layout |
| `/contact` | Public | Contact | Config-driven contact details/mechanism |
| `/privacy` | Public | Privacy Policy | Complete responsive policy layout |
| `/terms` | Public | Terms | Complete responsive terms layout |

## 9D. Stage 06 (Seller Applications & Product Management) Route Requirements

| Route | Access | Purpose | Key UI/Behavior Requirements |
|---|---|---|---|
| `/become-seller` | Authenticated Buyer only | Apply to become seller | Application form, duplicate pending blocked backend-side |
| `/become-seller/status` | Authenticated applicant | Application status | Pending/approved/rejected + rejection reason |
| `/dashboard/seller/products` | Seller | My products | Table with status filter/search/pagination |
| `/dashboard/seller/products/add` | Seller | Add product | Dynamic categories, private uploads, progress/previews, pending status |
| `/dashboard/seller/products/[productId]` | Seller | Product detail | Own product only |
| `/dashboard/seller/products/[productId]/edit` | Seller | Edit product | Important changes reset to pending |

Legacy redirects: `/seller/apply`, `/seller/application-status`, `/dashboard/seller/products/new`.

## 9E. Stage 07 (Cart, Checkout & Stripe) Route Requirements

| Route | Access | Purpose | Key UI/Behavior Requirements |
|---|---|---|---|
| `/cart` | Authenticated Buyer | Cart management | Server-calculated totals/discounts; no duplicate products |
| `/checkout` | Authenticated Buyer | Checkout | Backend-created Stripe Checkout Session only |
| `/payment/success` | Authenticated Buyer | Success result | Fetch real status from Express |
| `/payment/failed` | Authenticated Buyer | Failed result | Fetch real status; retry/return |
| `/payment/cancelled` | Authenticated Buyer | Cancelled result | Fetch real status; cart preserved when appropriate |

Legacy redirects: `/checkout/success`, `/checkout/cancel`.

## 9F. Stage 08 (Buyer Dashboard) Route Requirements

| Route | Access | Purpose | Key UI/Behavior Requirements |
|---|---|---|---|
| `/dashboard/buyer` | Authenticated active Buyer | Overview | Aggregated stats, recent purchases/downloads, quick links, recent activity |
| `/dashboard/buyer/purchases` | Authenticated active Buyer | Purchase history | Paginated table, filters, status badges, actions |
| `/dashboard/buyer/purchases/[orderId]` | Authenticated active Buyer | Order/transaction detail | Own order only; verified payment info |
| `/dashboard/buyer/reviews` | Authenticated active Buyer | Review management | Create/update/delete/filter own reviews; purchase eligibility |
| `/dashboard/buyer/downloads` | Authenticated active Buyer | Secure downloads | Paid owned products only; short-lived backend-authorized links |
| `/dashboard/buyer/profile` | Authenticated active Buyer | Profile settings | Whitelisted fields only |

Legacy redirects: `/dashboard/buyer/orders`, `/dashboard/buyer/orders/[orderId]`.

## 9G. Stage 09 (Seller Dashboard) Route Requirements

| Route | Access | Purpose | Key UI/Behavior Requirements |
|---|---|---|---|
| `/dashboard/seller` | Approved active Seller | Overview | Aggregation-based stats, monthly sales/earnings charts, best sellers, recent sales, approval activity |
| `/dashboard/seller/products` | Approved active Seller | My products | Own products only; search/status filters/pagination |
| `/dashboard/seller/products/add` | Approved active Seller | Add product | Reuse Stage 06 flow; categories/uploads/validation/pending status |
| `/dashboard/seller/sales` | Approved active Seller | Verified paid sales | Paid transactions only; date/product filters, pagination |
| `/dashboard/seller/earnings` | Approved active Seller | Earnings | 10% commission / 90% net from verified sales; no payouts |
| `/dashboard/seller/reviews` | Approved active Seller | Seller reviews | Read-only; product/rating filters; public-safe reviewer info |
| `/dashboard/seller/profile` | Approved active Seller | Profile | Whitelisted updates; public profile and approved listings |

Legacy redirects: `/dashboard/seller/analytics`, `/dashboard/seller/orders`.

## 9H. Stage 10 (Admin Dashboard) Route Requirements

| Route | Access | Purpose | Key UI/Behavior Requirements |
|---|---|---|---|
| `/dashboard/admin` | Authenticated active Admin | Overview | Aggregated platform metrics and charts |
| `/dashboard/admin/users` | Authenticated active Admin | User management | Search/filter; role/block/unblock with confirmation and audit |
| `/dashboard/admin/sellers` | Authenticated active Admin | Seller applications | Canonical review queue; approve/reject with reason |
| `/dashboard/admin/products` | Authenticated active Admin | Product moderation | Status filters; approve/reject/archive/delete with history |
| `/dashboard/admin/orders` | Authenticated active Admin | Order management | ID/email search, status filter, pagination, verified details |
| `/dashboard/admin/payments` | Authenticated active Admin | Payment management | Transaction search; safe validation info only |
| `/dashboard/admin/reviews` | Authenticated active Admin | Review moderation | Remove with reason; moderation history |
| `/dashboard/admin/audit` | Authenticated active Admin | Audit log | If audit storage exists |

Legacy redirect: `/dashboard/admin/seller-applications`.

## 9I. Stage 11 (AI & Advanced Challenges) Route Requirements

| Route | Access | Purpose | Key UI/Behavior Requirements |
|---|---|---|---|
| `/ai/recommendations` | Public or authenticated (documented) | Dedicated AI interface | Query input, example prompts, loading, real product cards, detail links, empty/error/retry |
| `/explore` (AI section) | Public | Inline AI suggestions | Labeled as AI; graceful fallback |
| `/products/[id]` (AI section) | Public | Related AI suggestions | Non-blocking; real approved products only |

Verified (not duplicated): Stage 05 explore search/filter/sort/pagination; Stage 08-10 buyer/seller/admin pagination and aggregation screens.

## 9J. Cross-Cutting Web Route Requirements (All Applicable Routes)

- [ ] Responsive layout (mobile/tablet/desktop).
- [ ] Consistent DoomMart theme tokens and components.
- [ ] Accessible navigation, labels, focus states, and keyboard support.
- [ ] Loading/empty/error/success states for data-driven screens.
- [ ] Role-aware navigation and route guards.
- [ ] No secrets or privileged logic in client components.
- [ ] Forms use validation and clear error messages (React Hook Form + Zod where appropriate).
- [ ] Toast/feedback patterns use Sonner consistently.
- [ ] AI features labeled as suggestions and degrade gracefully.

## 10. Ambiguity / Verification Notes

- The **six-business-collection requirement** is a backend/data-model verification item; web routes must not assume a specific schema beyond verified API contracts.
- Cart strategy was resolved in Stage 07 as authenticated-buyer cart only; no guest checkout.
- `/about`, `/contact`, `/privacy`, and `/terms` became mandatory in Stage 05; public seller storefront is documented as `/creators/[id]` unless a legacy `/sellers/[sellerId]` redirect is retained.
- The old `/marketplace` path is retained only as a legacy redirect to `/explore`; do not duplicate marketplace UI.
- Admin audit storage must use a documented existing mechanism; do not introduce a new business collection without verification.
- Canonical admin seller application path is `/dashboard/admin/sellers`; `/dashboard/admin/seller-applications` is a legacy redirect.
- AI recommendations must use real approved products; no invented names/prices/sellers/IDs. Optional improvements (wishlist, comparison, coupons, verification, notifications) are deferred unless explicitly documented and six-collection compliant.