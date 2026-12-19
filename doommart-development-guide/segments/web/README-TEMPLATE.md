# DoomMart Web — Frontend Repository README Template

> Template for the future frontend repository README. Fill every `[fill]` item during Stage 12. Only public-safe `NEXT_PUBLIC_*` values may be documented; never include secret values or Admin credentials.

## Project Name

DoomMart Web

## Project Purpose

The Next.js App Router frontend for DoomMart, a premium digital marketplace for creative assets. It provides the public marketplace, authentication UI, cart/checkout handoff, protected buyer/seller/admin dashboards, and AI-assisted product discovery.

## Live URLs and Repositories

- Live site URL: `[fill]`
- Frontend repository: `[fill]`
- Backend repository: `[fill]`
- Backend API base URL: `[fill]`
- Deployment platform: `Vercel`

## Features

- [fill: cinematic homepage and public marketplace]
- [fill: product details and creator profiles]
- [fill: auth flows and role-aware navigation]
- [fill: cart and Stripe Checkout handoff]
- [fill: buyer dashboard]
- [fill: seller dashboard]
- [fill: admin dashboard]
- [fill: Gemini recommendation interface]

## Technology Stack

- Next.js (App Router) `[version]`
- React `[version]`
- TypeScript `[version]`
- Tailwind CSS `[version]`
- shadcn/ui `[version]`
- Motion for React `[version]`
- Recharts `[version]`
- React Hook Form + Zod `[versions]`
- Sonner `[version]`
- Lucide React `[version]`

## NPM Packages

List the actual installed packages and versions used in production.

```text
Runtime: [fill]
Development: [fill]
Testing: [fill]
```

## Installation

```bash
npm install
cp .env.example .env
npm run dev
```

Fill the actual scripts used by the repository (`dev`, `build`, `start`, `lint`, `typecheck`, `test`).

## Environment Variables (Public-Safe Names Only)

| Variable | Purpose | Required | Scope |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API base URL | Yes | Client-safe |
| `NEXT_PUBLIC_APP_URL` | Frontend canonical URL | Yes | Client-safe |
| `[fill: auth public base URL if used]` | Better Auth client URL | [fill] | Client-safe |
| `[fill: other NEXT_PUBLIC variables]` | [fill] | [fill] | Client-safe |

> Never put Stripe secret keys, webhook secrets, Gemini keys, database URIs, or storage credentials in frontend environment variables.

## Local Development

1. Configure local `.env` with the backend API URL.
2. Run `npm run dev`.
3. Verify public pages, auth redirects, and protected route refresh.
4. Use the backend repository for API/session setup.

## Routes and Pages

- Public: `/`, `/explore`, `/products/[id]`, `/creators/[id]`, `/about`, `/contact`, `/privacy`, `/terms`.
- Auth: `/sign-in`, `/sign-up`, `/auth/callback`, `/sign-out`, `/unauthorized`.
- Cart/payment: `/cart`, `/checkout`, `/payment/success`, `/payment/failed`, `/payment/cancelled`.
- Buyer: `/dashboard/buyer/*`.
- Seller: `/dashboard/seller/*`, `/become-seller`, `/become-seller/status`.
- Admin: `/dashboard/admin/*`.
- AI: `/ai/recommendations`.
- Legacy redirects: `/marketplace`, old seller/checkout/buyer order/admin application paths.

Document the canonical route list and any implementation-specific changes.

## API Integration

- Backend API is the source of truth for auth, roles, products, orders, payments, downloads, and recommendations.
- No client-side role/ownership checks are authoritative.
- All data-driven pages handle loading, empty, error, and success states.
- Search/filter/sort/pagination state is reflected in URL query params where applicable.

## Authentication Architecture

- Better Auth client flows handle sign-up, sign-in, social login, logout, and session state.
- UI guards complement backend verification; backend remains authoritative.
- Private route refresh must preserve the authenticated session rather than forcing login.
- Role-based redirects use verified role information.

## Stripe Integration

- Checkout is started through a backend-created Stripe Checkout Session.
- Frontend never calculates source-of-truth prices or trusts URL params for payment status.
- Payment result pages fetch real status from Express.
- Download actions appear only after backend verifies paid ownership.

## AI Integration

- `/ai/recommendations` accepts a user query and displays real approved products returned by the backend.
- Recommendations are labeled as AI suggestions.
- Loading, empty, error, and retry states are included.
- No Gemini key exists in client bundles.

## Deployment Instructions

1. Configure Vercel project with production `NEXT_PUBLIC_*` values.
2. Set backend trusted origins and CORS allowlist to the deployed frontend URL.
3. Build and deploy.
4. Smoke-test direct navigation, private route refresh, assets, search/filter/sort/pagination, checkout handoff, dashboards, and AI UI.
5. Record no CORS errors, unexpected 404s, or 504s.

## Performance and Accessibility

- [fill: image optimization notes]
- [fill: snowfall/reduced-motion notes]
- [fill: keyboard navigation and contrast checks]
- [fill: layout shift checks]

## Tests

- [fill: commands and results for lint, typecheck, unit/component tests]
- [fill: direct navigation/refresh test results]
- [fill: responsive and accessibility results]

## Submission Notes

Admin credentials and private URLs must be supplied only in the secure final submission checklist, never in this public README.
