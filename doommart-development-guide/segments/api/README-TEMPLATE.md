# DoomMart API — Backend Repository README Template

> Template for the future backend repository README. Fill every `[fill]` item during Stage 12. Environment variable names are allowed; **values and credentials are not**. Never include Admin credentials in public documentation.

## Project Name

DoomMart API

## Project Purpose

The Express + TypeScript backend for DoomMart, a premium digital marketplace for creative assets. It provides authentication/session verification, RBAC, product and seller workflows, Stripe Checkout/webhooks, secure download authorization, dashboards, and Gemini-backed recommendations.

## Live URLs and Repositories

- Live API base URL: `[fill]`
- Health endpoint: `[fill]`
- Live frontend URL: `[fill]`
- Frontend repository: `[fill]`
- Backend repository: `[fill]`
- Deployment platform: `[Railway/Render — fill actual]`

## Features

- [fill: product/catalog APIs]
- [fill: Better Auth integration, session verification, RBAC]
- [fill: seller applications and product management]
- [fill: cart, checkout, orders, payments]
- [fill: Stripe webhook verification and idempotency]
- [fill: protected digital downloads]
- [fill: buyer/seller/admin dashboard APIs]
- [fill: Gemini recommendations]

## Technology Stack

- Node.js `[version]`
- Express.js `[version]`
- TypeScript `[version]`
- MongoDB Atlas `[driver/ODM]`
- Better Auth + MongoDB Adapter
- Stripe Node SDK
- Google Gemini SDK
- Zod
- [fill: testing/runtime tooling]

## NPM Packages

List the actual installed packages and versions used in production. Group runtime and dev dependencies.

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

## Environment Variables (Names Only)

Document names, purpose, and where to obtain values. **Do not include real values.**

| Variable | Purpose | Required | Scope |
|---|---|---|---|
| `NODE_ENV` | Runtime mode | Yes | Server |
| `PORT` | API port | Yes | Server |
| `MONGODB_URI` | MongoDB Atlas connection string | Yes | Server |
| `BETTER_AUTH_SECRET` | Better Auth secret | Yes | Server |
| `BETTER_AUTH_URL` | Backend auth base URL | Yes | Server |
| `FRONTEND_URL` | Deployed frontend URL | Yes | Server |
| `CORS_ORIGINS` | Allowed frontend origins | Yes | Server |
| `STRIPE_SECRET_KEY` | Stripe server-side key | Yes | Server |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret | Yes | Server |
| `GEMINI_API_KEY` | Gemini API key | Yes | Server |
| `[fill: S3/storage variable names]` | Private storage credentials/bucket | Yes | Server |
| `[fill: other variables]` | [fill] | [fill] | [fill] |

> Keep `.env` files out of Git. Use `.env.example` with empty placeholders only.

## Local Development

1. Start or connect to MongoDB Atlas.
2. Configure local `.env` values securely.
3. Run `npm run dev`.
4. Verify health endpoint: `[fill]`.
5. Verify protected routes with a local test session.

## API Documentation

- Base path: `/api/v1`
- Route inventory: link to the backend route documentation used for this repository.
- Standard response shape: `[fill]`
- Error format: `[fill]`
- Authentication: Better Auth session/token verification.
- RBAC roles: `buyer`, `seller`, `admin`.

Include or link the full endpoint table for auth, products, sellers, cart, checkout, webhooks, orders, payments, downloads, dashboards, and AI recommendations.

## Database Architecture

- Database: MongoDB Atlas.
- Proposed business collections (verify against the original assignment): `users`, `sellerapplications`, `products`, `orders`, `reviews`, `payments`.
- Better Auth persistence: `[fill: adapter collections/tables]`.
- Embedded fields/audit records: `[fill]`.
- Indexes: `[fill: indexes and query patterns]`.

Explicitly document the six-business-collection verification status and any ambiguity.

## Authentication Architecture

- Better Auth handles registration, login, social login, sessions, and logout.
- Express verifies sessions/tokens server-side via `[fill: documented mechanism]`.
- Authorization is enforced server-side with `verifyToken`, `verifyActiveAccount`, `verifyAdmin`, `verifySeller`, `verifyBuyer`, and ownership checks.
- UI guards are not treated as authoritative.

## Stripe Integration

- Checkout Sessions are created only by Express using database-verified prices and totals.
- Webhook endpoint: `/api/v1/webhooks/stripe`.
- Signature verification uses raw body and `STRIPE_WEBHOOK_SECRET`.
- Webhook processing is idempotent.
- Commission: 10% platform / 90% seller net from verified successful payments.
- Configuration details: link to the Stripe configuration document.

## AI Integration

- Gemini is called only from server-side services.
- `GEMINI_API_KEY` is never exposed to the frontend.
- Recommendations use approved products from MongoDB and verify returned product IDs.
- Invalid model output falls back safely.

## Deployment Instructions

1. Configure production environment variables in Railway/Render.
2. Set trusted origins and CORS allowlist to the deployed frontend URL.
3. Configure MongoDB Atlas network access.
4. Configure Stripe production keys and production webhook endpoint.
5. Configure Gemini API key and private storage credentials.
6. Deploy and smoke-test health, auth, checkout, webhooks, downloads, and dashboards.
7. Record no 404/504/CORS errors and verified private route refresh behavior.

## Security Notes

- No secrets, Admin credentials, or build artifacts are committed.
- Errors returned to clients contain no stack traces or secrets.
- All external input is validated with Zod.
- Sensitive endpoints are rate-limited where applicable.

## Tests

- [fill: commands and results for lint, typecheck, unit, integration, security checks]
- [fill: Stripe test-mode results]
- [fill: AI endpoint results]

## Submission Notes

Admin credentials and private URLs must be supplied only in the secure final submission checklist, never in this public README.
