# Stage 07 Requirements — Cart, Checkout & Stripe (Web Segment)

> Documentation-only. No application code should be created by this document.

## Source

- Stage prompt: `../../stages/07-stripe-payment.md`
- Global rules: `../../AGENTS.md`

## Scope

Build authenticated buyer cart, checkout review/handoff, and payment result pages using backend-calculated data and real Stripe Checkout Sessions.

## Web Requirements (Stage 07)

- [ ] Cart page: view/update/remove approved products; show subtotal, discounts, final amount.
- [ ] Checkout page: display server-verified products, thumbnails, prices, discounts, totals.
- [ ] Only authenticated Buyers can checkout/purchase.
- [ ] Redirect to Stripe Checkout using backend-created session only.
- [ ] Payment result pages fetch actual order/payment status from Express.
- [ ] Never treat URL query params as proof of payment.
- [ ] Show pending state if webhook confirmation has not arrived.
- [ ] Failed/cancelled pages offer safe retry/return actions.
- [ ] Download links appear only after backend verifies paid ownership.
- [ ] Loading, empty, error, retry, and success states on all data-driven screens.
- [ ] No Stripe secret keys exposed to frontend.

## Web Routes & Pages (Stage 07)

| Route | Access | Purpose |
|---|---|---|
| `/cart` | Authenticated Buyer | Cart management |
| `/checkout` | Authenticated Buyer | Checkout review and Stripe handoff |
| `/payment/success` | Authenticated Buyer | Real payment status from Express |
| `/payment/failed` | Authenticated Buyer | Failed result state |
| `/payment/cancelled` | Authenticated Buyer | Cancelled result state |
| `/checkout/success` | Authenticated legacy | Redirect to `/payment/success` |
| `/checkout/cancel` | Authenticated legacy | Redirect to `/payment/cancelled` |

## Explicit Non-Goals

- No full buyer dashboard implementation.
- No seller earnings dashboard UI.
- No admin payment dashboard UI.
- No AI features.
- No fake payments or client-side price calculations as source of truth.
