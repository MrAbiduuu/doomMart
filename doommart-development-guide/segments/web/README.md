# Web Segment (Frontend)

This segment covers the **DoomMart web/frontend** implementation scope. It is a documentation segment for future development (not an instruction to build now).

## Scope

- Next.js App Router + TypeScript frontend
- Tailwind CSS + shadcn/ui + Motion for React UI
- DoomMart design system and cinematic winter-apocalypse theme
- Public marketplace pages (home, catalog, product details)
- Auth UI flows (sign up/sign in/sign out) integrated with Better Auth
- Buyer, seller, and admin dashboard interfaces
- Cart and Stripe Checkout handoff UX
- Forms with React Hook Form + Zod validation
- Charts/analytics UI (Recharts) and notifications (Sonner)

## Key Responsibilities

- Deliver a premium, responsive, accessible user experience.
- Enforce role-aware navigation and UI guards (server-side enforcement remains mandatory in API).
- Handle loading, empty, error, and success states consistently.
- Present AI recommendations clearly as suggestions.

## Related Stages

Primary: 01, 02, 05, 06, 07, 08, 09, 10, 11, 12  
Supporting: 03, 04 (contracts/auth behavior consumed by web)

## Stage Requirement Files

- `STAGE-02-DESIGN-SYSTEM-REQUIREMENTS.md` — Stage 02 web requirements, routes, and pages (documentation-only)
- `STAGE-03-DATABASE-BACKEND-REQUIREMENTS.md` — Stage 03 web impact note (no new web routes/pages)
- `STAGE-04-AUTH-RBAC-REQUIREMENTS.md` — Stage 04 auth pages, routes, and RBAC UI requirements
- `STAGE-05-PUBLIC-MARKETPLACE-REQUIREMENTS.md` — Stage 05 public marketplace pages, routes, and API-backed data requirements
- `STAGE-06-SELLER-MANAGEMENT-REQUIREMENTS.md` — Stage 06 seller application/product management pages, routes, and upload requirements
- `STAGE-07-STRIPE-PAYMENT-REQUIREMENTS.md` — Stage 07 cart/checkout/payment result pages, routes, and Stripe integration requirements
- `STAGE-08-BUYER-DASHBOARD-REQUIREMENTS.md` — Stage 08 buyer dashboard overview/purchases/reviews/downloads/profile pages and routes
- `STAGE-09-SELLER-DASHBOARD-REQUIREMENTS.md` — Stage 09 seller dashboard overview/sales/earnings/reviews/profile pages and routes
- `STAGE-10-ADMIN-DASHBOARD-REQUIREMENTS.md` — Stage 10 admin overview/user/seller/product/order/payment/review/audit pages and routes
- `STAGE-11-AI-ADVANCED-CHALLENGES-REQUIREMENTS.md` — Stage 11 AI recommendation UI and advanced challenge verification requirements

## Rules

- Follow the single root `AGENTS.md` for all permanent rules.
- Do not implement backend secrets or privileged business logic in client components.
- Do not invent missing assignment requirements; flag ambiguities for verification.
