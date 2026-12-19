# Web Segment Requirements (Planned)

This file defines **frontend/web requirements** for DoomMart. It is documentation-only (no code).

> Follow the root rules in `../../AGENTS.md`. Do not invent missing assignment requirements. Preserve the **six-business-collection requirement** as a verified backend/data constraint; web must consume verified API contracts.

## 1. Scope

- Next.js (App Router) + TypeScript
- Tailwind CSS + shadcn/ui + Motion for React
- Better Auth client flows integrated with backend session
- Role-aware UI (buyer/seller/admin) with server-side enforcement in API
- Stripe Checkout handoff UX
- Buyer/seller/admin dashboards
- Recharts analytics, Sonner feedback, Lucide icons
- React Hook Form + Zod for form handling/validation

## 2. Design & UX Requirements

- [ ] Apply DoomMart design identity consistently:
  - Midnight Forest `#071C16`
  - Deep Emerald `#103D2E`
  - Antique Gold `#C5A35B`
  - Champagne Gold `#E8D5A3`
  - Glacier Blue `#75C9E8`
  - Ice Blue `#C5EEFF`
  - Snow White `#F1F5F3`
  - Dark Surface `#10251E`
- [ ] Maintain premium winter-apocalypse aesthetic (golden/icy snowfall, cinematic dark emerald surfaces).
- [ ] Ensure responsive layouts (mobile/tablet/desktop).
- [ ] Provide accessible UI (labels, keyboard navigation, focus states, contrast).
- [ ] Use Motion for React tastefully (purposeful, non-blocking).
- [ ] Show clear loading, empty, error, and success states.

## 2A. Stage 02 Route/Page Requirements (Design System)

- [ ] Add internal preview route `/design-system` (non-public product page) for Stage 02 verification.
- [ ] Preview page must display tokens, typography, component variants/states, layout shells, and snowfall demo.
- [ ] Preview page must use static/local placeholder content only (no business API dependency).
- [ ] Do not build business pages (marketplace, cart, dashboards) in Stage 02.
- [ ] Document actual route/path in `ROUTES.md` and `PAGES.md` if implementation name differs.

## 2B. Stage 03 Route/Page Impact

- [ ] No new web routes/pages in Stage 03.
- [ ] Preserve Stage 02 UI only; do not build business pages or API-dependent routes.

## 2C. Stage 04 Route/Page Requirements (Authentication & RBAC)

- [ ] Add login, registration, auth callback, sign-out, unauthorized, and role-aware dashboard redirect routes.
- [ ] Implement auth provider, protected route handling, session loading, and logout.
- [ ] Preserve safe intended destination URLs when redirecting to login.
- [ ] Show role-aware navigation based on verified session/role.
- [ ] Do not implement dashboard business screens, seller application workflow, or payments.

## 2D. Stage 05 Route/Page Requirements (Public Marketplace)

- [ ] Implement public navbar/footer, homepage, `/explore`, `/products/[id]`, `/creators/[id]`, `/about`, `/contact`, `/privacy`, and `/terms`.
- [ ] Search/filter/sort/pagination state must live in URL query params and work together on refresh/direct navigation.
- [ ] Every data-driven public page must include loading/empty/error/retry states.
- [ ] Purchase CTAs require authentication with safe destination preservation; no cart/checkout business logic yet.

## 2E. Stage 06 Route/Page Requirements (Seller Management)

- [ ] Implement canonical `/become-seller`, `/become-seller/status`, `/dashboard/seller/products/add`, product detail, and edit routes.
- [ ] Redirect legacy `/seller/apply`, `/seller/application-status`, and `/dashboard/seller/products/new`.
- [ ] Uploads must use backend-authorized private storage flows; no raw private URLs in UI.
- [ ] Do not implement admin dashboard UI, payments, analytics, or AI features.

## 2F. Stage 07 Route/Page Requirements (Cart, Checkout & Stripe)

- [ ] Implement authenticated `/cart`, `/checkout`, and canonical `/payment/{success,failed,cancelled}` routes.
- [ ] Legacy checkout result routes redirect to canonical payment result routes.
- [ ] All totals/statuses come from Express; frontend never calculates source-of-truth prices or trusts URL params.
- [ ] Download actions appear only after backend verifies paid ownership.
- [ ] Do not implement full dashboards or AI features.

## 2G. Stage 08 Route/Page Requirements (Buyer Dashboard)

- [ ] Implement buyer dashboard layout and canonical routes: `/dashboard/buyer`, `/purchases`, `/purchases/[orderId]`, `/reviews`, `/downloads`, `/profile`.
- [ ] Redirect legacy `/dashboard/buyer/orders` and `/dashboard/buyer/orders/[orderId]` to canonical purchase routes.
- [ ] All statistics come from MongoDB aggregation over actual buyer records; no fake counters.
- [ ] All data is scoped to the authenticated active Buyer; backend enforces ownership.
- [ ] Reviews require verified purchase, one per product, with backend duplicate and seller self-review prevention.
- [ ] Downloads show only paid owned products with backend-generated short-lived URLs.
- [ ] Profile updates are whitelisted; no role/status/auth identifier changes.
- [ ] Do not implement seller/admin dashboards or AI features.

## 2H. Stage 09 Route/Page Requirements (Seller Dashboard)

- [ ] Implement approved-Seller-only routes: `/dashboard/seller`, `/products`, `/products/add`, `/sales`, `/earnings`, `/reviews`, `/profile`.
- [ ] Redirect legacy `/dashboard/seller/analytics` to `/earnings` and `/dashboard/seller/orders` to `/sales`.
- [ ] All stats/charts come from server-side MongoDB aggregation; no client-side full-collection calculations.
- [ ] Sales include only verified paid transactions; pending products cannot generate sales.
- [ ] Earnings use 10% commission / 90% net from verified sales with no payout automation.
- [ ] Reuse Stage 06 product management/submission; do not duplicate the flow.
- [ ] Seller reviews are read-only with product/rating filters.
- [ ] Do not implement admin dashboard or AI features.

## 2I. Stage 10 Route/Page Requirements (Admin Dashboard)

- [ ] Implement authenticated active-Admin-only routes: `/dashboard/admin`, `/users`, `/sellers`, `/products`, `/orders`, `/payments`, `/reviews`, `/audit` (if logging exists).
- [ ] Redirect legacy `/dashboard/admin/seller-applications` to `/dashboard/admin/sellers`.
- [ ] All metrics/charts come from server-side MongoDB aggregation; verified revenue only.
- [ ] User management: exactly three roles, last-active-Admin protection, validated transitions, audited role/block/unblock actions.
- [ ] Moderation requires reasons where specified and records history; Admins cannot mark unverified orders paid.
- [ ] No sensitive payment credentials, card data, or private storage identifiers are displayed.
- [ ] Do not implement AI features or final deployment work.

## 2J. Stage 11 Route/Page Requirements (AI & Advanced Challenges)

- [ ] Implement `/ai/recommendations` with query input, example prompts, loading, real product cards, detail links, empty/error/retry states.
- [ ] Label recommendations as AI suggestions; graceful fallback on `/explore` and `/products/[id]` inline sections.
- [ ] Never display invented product names/prices/sellers/IDs or expose secrets.
- [ ] Verify URL-driven search/filter/sort/pagination and pagination metadata on at least two pages.
- [ ] Optional improvements (wishlist, comparison, coupons, seller verification, notifications) are deferred unless documented and six-collection compliant.

## 3. Functional Requirements

### 3.1 Public Marketplace
- [ ] Homepage communicates brand, tagline, and value proposition with real API data.
- [ ] `/explore` lists approved products with URL-driven search/filter/sort/pagination.
- [ ] Search supports name, description, tags, creator where supported, and software/asset type where documented.
- [ ] Featured products (six), trending, recently added, featured creators, and genuine reviews are dynamic.
- [ ] Product detail page shows full public product info, verified reviews, and purchase CTAs with auth gating.
- [ ] Creator profile shows public seller info and approved products only.
- [ ] `/about`, `/contact`, `/privacy`, and `/terms` provide complete responsive content layouts.
- [ ] Public pages show only approved/visible products and no fake data.

### 3.2 Authentication & Access
- [ ] Sign-up, sign-in, and sign-out pages/flows work with Better Auth.
- [ ] Session-aware UI reflects authenticated state.
- [ ] Protected routes redirect/deny unauthorized users appropriately.
- [ ] Role-aware navigation shows only allowed dashboard/actions.
- [ ] Unauthorized access shows friendly access-denied UI.

### 3.3 Cart & Checkout
- [ ] Authenticated Buyer cart supports view/add/update/remove/clear with no duplicate products.
- [ ] Cart shows server-calculated subtotal, discounts, and final amount.
- [ ] Checkout page shows server-verified summary and starts Stripe Checkout via backend-created session.
- [ ] `/payment/success`, `/payment/failed`, and `/payment/cancelled` fetch real status from Express.
- [ ] UI never treats query params as proof of payment and never exposes Stripe secret keys.

### 3.4 Buyer Dashboard
- [ ] Buyer overview shows aggregation-based stats (purchases, amount spent, downloadable products, reviews), recent purchases/downloads, quick links, recent activity.
- [ ] Buyer can view paginated purchase history and own order/transaction details.
- [ ] Buyer can create/update/delete/filter own reviews with verified-purchase eligibility and one-per-product enforcement.
- [ ] Buyer can access purchased downloads securely via backend-generated short-lived URLs.
- [ ] Buyer can edit only permitted profile fields (name, email display, image, phone, bio).
- [ ] All buyer dashboard data is scoped to the authenticated active Buyer.

### 3.5 Seller Onboarding & Dashboard
- [ ] Authenticated Buyer can submit seller application at `/become-seller`.
- [ ] Applicant can view status at `/become-seller/status` (pending/approved/rejected + reason).
- [ ] Pending/rejected applicants cannot access Seller Dashboard.
- [ ] Seller can create/edit/manage own products via `/dashboard/seller/products` (Stage 06 reuse).
- [ ] Product submission loads dynamic categories, validates files/prices, stores files privately, shows progress/previews.
- [ ] Important product edits reset product to pending and display rejection reasons.
- [ ] Seller overview shows aggregation-based product/status/sales/earnings/rating stats with monthly charts, best sellers, recent sales, and approval activity.
- [ ] Seller sales show only verified paid transactions with date/product filters and 10%/90% breakdown.
- [ ] Seller earnings show gross/commission/estimated net and monthly history; no payout automation.
- [ ] Seller reviews are read-only with product/rating filters; sellers cannot edit/delete customer reviews.
- [ ] Seller can edit permitted profile/store fields and preview public profile with approved listings.

### 3.6 Admin Dashboard
- [ ] Admin overview shows aggregation-based platform metrics and charts (users/sellers/buyers/products/pending/orders/verified revenue, monthly sales/revenue, registrations, category distribution).
- [ ] Admin can manage users with search/filter, validated role changes, block/unblock, and last-active-Admin protection.
- [ ] Admin can review/approve/reject seller applications with required rejection reason and backend role change.
- [ ] Admin can moderate products with required rejection reason and reliable approval history.
- [ ] Admin can view/search orders and payments with status filters and safe details; cannot manually mark unverified orders paid.
- [ ] Admin can remove reviews with a moderation reason and view moderation history.
- [ ] Admin actions require confirmation for destructive/sensitive operations and are recorded in audit information.

### 3.7 AI Recommendations (Gemini)
- [ ] Dedicated `/ai/recommendations` interface plus scoped explore/product/buyer surfaces.
- [ ] Query input with suggested example prompts; loading animation and retry on error.
- [ ] Recommendations are real approved products verified by the backend; no invented data.
- [ ] Label AI output clearly as suggestions with graceful fallback.
- [ ] Handle AI loading/empty/error/fallback states gracefully.
- [ ] Never expose secrets or internal prompt/system instructions.

## 4. Forms, Validation & Feedback

- [ ] Use React Hook Form + Zod for complex forms.
- [ ] Show inline field errors and accessible form messages.
- [ ] Use Sonner for success/error/info toasts consistently.
- [ ] Prevent duplicate submissions on critical actions (checkout, apply, save).

## 5. Data & Integration Requirements

- [ ] Use backend API as source of truth for auth, roles, products, orders, payments, downloads.
- [ ] Do not trust client-only role/ownership checks.
- [ ] Handle API errors with safe user-facing messages.
- [ ] Support pagination/filter/sort query states in URL where appropriate.

## 6. Page & Route Map (Reference)

- See `ROUTES.md` for planned route paths and access levels.
- See `PAGES.md` for page-level inventory (sections, key UI elements, and route purpose).