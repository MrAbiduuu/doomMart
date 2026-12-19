# Stripe Configuration Template (Backend)

> Template for documenting Stripe setup in Stage 12. Use **test mode** for verification and production mode only after all checks pass. Record variable names and configuration steps, never secret values.

## Overview

- Stripe mode used for testing: `test`
- Stripe mode used in production: `live`
- Backend Checkout Session route: `POST /api/v1/checkout/session`
- Backend webhook route: `POST /api/v1/webhooks/stripe`
- Frontend result routes: `/payment/success`, `/payment/failed`, `/payment/cancelled`

## Environment Variable Names (No Values)

| Variable | Purpose | Required | Scope |
|---|---|---|---|
| `STRIPE_SECRET_KEY` | Create Checkout Sessions and query Stripe | Yes | Server only |
| `STRIPE_WEBHOOK_SECRET` | Verify webhook signatures | Yes | Server only |
| `FRONTEND_URL` | Base URL for success/cancel redirects | Yes | Server only |
| `[fill: publishable key name if used]` | Client-safe publishable key | Optional | Client-safe only |
| `[fill: other Stripe vars]` | [fill] | [fill] | [fill] |

> Never commit `.env` files with values. Never expose `STRIPE_SECRET_KEY` or `STRIPE_WEBHOOK_SECRET` to the frontend or documentation.

## Checkout Session Configuration

- [ ] Session is created only by Express after DB-verifying cart/product prices and availability.
- [ ] Line items use server-calculated amounts; frontend values are display-only.
- [ ] Success URL: `[fill: production/test URL]`
- [ ] Cancel URL: `[fill: production/test URL]`
- [ ] Customer/order metadata: `[fill: safe identifiers only]`
- [ ] No sensitive customer data or secret values are placed in metadata.

## Webhook Endpoint Configuration

- Endpoint URL: `[fill: https://<api-domain>/api/v1/webhooks/stripe]`
- Signing secret source: `STRIPE_WEBHOOK_SECRET`
- Events consumed: `[fill: exact events handled by implementation]`
- Raw body handling: webhook route must receive the unparsed body before JSON parsing.
- Signature verification: use Stripe SDK signature verification; reject invalid signatures.
- Unknown events: acknowledge safely without mutating order/payment state.

## Idempotency and Concurrency

- [ ] Duplicate webhook deliveries do not create duplicate orders/payments/fulfillments.
- [ ] Event IDs or provider references are recorded using a documented existing mechanism.
- [ ] Repeated events converge to the same final state.
- [ ] Concurrent webhook deliveries do not corrupt order/payment records.

## Order and Payment State Rules

- [ ] Order/payment status changes only from verified Stripe events.
- [ ] Admins never manually mark unverified orders as paid.
- [ ] Frontend never marks payment status from URL params.
- [ ] Failed/cancelled sessions do not grant downloads.
- [ ] Successful verified payments grant buyer download access only.

## Commission and Earnings

- Platform commission: 10%.
- Seller net earnings: 90%.
- Calculations use server-verified successful payments only.
- Seller analytics must not count pending/failed/cancelled payments.

## Download Authorization

- Download access requires verified paid ownership and an active account.
- Signed/short-lived URLs or controlled proxy access are generated server-side.
- Private storage identifiers and credentials are never exposed to clients.

## Test Mode Checklist

| Check | Result | Evidence |
|---|---|---|
| Checkout Session creation | `[fill]` | `[fill]` |
| Correct product prices and order totals | `[fill]` | `[fill]` |
| Successful payment webhook | `[fill]` | `[fill]` |
| Failed payment | `[fill]` | `[fill]` |
| Cancelled payment | `[fill]` | `[fill]` |
| Webhook signature validation | `[fill]` | `[fill]` |
| Duplicate webhook handling | `[fill]` | `[fill]` |
| Idempotency | `[fill]` | `[fill]` |
| Order fulfillment after webhook | `[fill]` | `[fill]` |
| Seller commission (10%/90%) | `[fill]` | `[fill]` |
| Buyer download authorization | `[fill]` | `[fill]` |

## Production Checklist

- [ ] Production Stripe keys configured in deployment environment.
- [ ] Production webhook endpoint registered with the deployed backend URL.
- [ ] Webhook signing secret rotated/configured for production.
- [ ] HTTPS assumed for all callbacks and redirects.
- [ ] Success/cancel URLs point to the deployed frontend.
- [ ] CORS allowlist includes the deployed frontend origin.
- [ ] Post-deploy smoke test completed with no unexpected 404/504/CORS errors.

## Secret Handling

- No Stripe secret keys, webhook secrets, or raw webhook payloads containing sensitive data are committed.
- Server logs omit full card details and secrets.
- If any Stripe secret was exposed, rotate it before submission.
