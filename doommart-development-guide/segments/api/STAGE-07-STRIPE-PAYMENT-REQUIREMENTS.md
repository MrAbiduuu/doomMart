# Stage 07 Requirements — Cart, Checkout & Stripe (API Segment)

> Documentation-only. No application code should be created by this document.

## Source

- Stage prompt: `../../stages/07-stripe-payment.md`
- Global rules: `../../AGENTS.md`

## Scope

Implement authenticated buyer cart, server-calculated Stripe Checkout, verified webhooks, reliable order/payment lifecycle, seller earnings split, and post-payment download authorization.

## API Requirements (Stage 07)

### Cart
- [ ] Authenticated buyer cart only; owner derived from session.
- [ ] Add/remove/view/update cart; prevent duplicate product entries.
- [ ] Backend validates product approval, availability, prices, discounts.
- [ ] Never trust frontend prices.

### Checkout
- [ ] Create Stripe Checkout Sessions backend-side.
- [ ] Server-side line items from database prices.
- [ ] Verify buyer, product approval/availability, duplicate ownership (single-purchase licensing by default).
- [ ] Create pending order/payment records before redirect.

### Webhooks & Payment Lifecycle
- [ ] Raw request body handling and Stripe signature verification.
- [ ] Verify event authenticity, order association, amount, currency.
- [ ] Idempotent event handling; no duplicate fulfillment.
- [ ] Use exact Stage 03 status model; map only with documented clarification.
- [ ] Never mark paid from redirect; never fulfill before verified payment.

### Seller Earnings
- [ ] 10% platform commission, 90% seller net from actual successful sale amount.
- [ ] Integer minor units and deterministic rounding; totals reconcile.
- [ ] Auditable per-order-item breakdown.

### Downloads
- [ ] After verified paid ownership only: generate short-lived private download URL.
- [ ] Never expose storage credentials or permanent private links.
- [ ] Record download activity where supported.

## API Routes (Stage 07)

| Method | Route | Auth | Role | Purpose |
|---|---|---|---|---|
| GET | `/api/v1/cart` | Yes | Buyer | View cart |
| POST | `/api/v1/cart/items` | Yes | Buyer | Add product |
| PATCH | `/api/v1/cart/items/:itemId` | Yes | Buyer | Update item |
| DELETE | `/api/v1/cart/items/:itemId` | Yes | Buyer | Remove item |
| DELETE | `/api/v1/cart` | Yes | Buyer | Clear cart |
| POST | `/api/v1/checkout/session` | Yes | Buyer | Create Checkout Session |
| GET | `/api/v1/checkout/session/:sessionId` | Yes | Buyer | Safe status lookup |
| POST | `/api/v1/webhooks/stripe` | Signature | Stripe | Webhook receiver |
| GET | `/api/v1/orders/me` | Yes | Buyer | Orders |
| GET | `/api/v1/orders/me/:orderId` | Yes | Buyer | Order detail |
| GET | `/api/v1/payments/:paymentId` | Yes | Buyer/Admin | Actual payment status |
| GET | `/api/v1/seller/orders` | Yes | Seller | Seller order context |
| GET | `/api/v1/seller/earnings` | Yes | Seller | Verified earnings |
| GET | `/api/v1/admin/payments` | Yes | Admin | Payment audit |
| POST | `/api/v1/downloads/:productId/link` | Yes | Buyer | Short-lived download URL |
| GET | `/api/v1/admin/download-logs` | Yes | Admin | Download logs (optional) |

## Environment Variables (Names Only)

- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `STRIPE_SUCCESS_URL`
- `STRIPE_CANCEL_URL`
- `NEXT_PUBLIC_APP_URL` or documented equivalent
- Optional `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` only if used

No secret values in docs or client bundles.

## Explicit Non-Goals

- No buyer/seller/admin dashboard business screens.
- No Gemini AI features.
- No new business collections without verification.
