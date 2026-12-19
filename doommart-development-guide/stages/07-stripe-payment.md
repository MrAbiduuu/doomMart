# Stage 07 — Cart, Checkout and Stripe Payments

> **Documentation-only prompt for future implementation.** This file is an instruction for an AI coding agent. Do not execute it as part of this documentation task.

## 1. Stage Objective

Act as a senior payment integration engineer specializing in Express.js, Stripe, and secure e-commerce workflows. Implement the complete DoomMart purchasing system: authenticated buyer cart, server-side checkout calculation, Stripe Checkout Sessions, verified webhooks, reliable order/payment lifecycle, seller earnings split, payment result pages, and post-payment download authorization.

## 2. Why This Stage Is Necessary

- Converts approved products into secure paid purchases.
- Prevents client-controlled prices, fake success redirects, duplicate fulfillment, and premature download access.
- Establishes auditable payment/order records for buyer, seller, and admin features.
- Implements the 10% platform commission / 90% seller net rule from verified sales only.
- Resolves the cart strategy as authenticated-buyer cart before dashboards are built.

## 3. Dependencies

- Requires Stages 01-06.
- Follows `../AGENTS.md` as the single source of permanent rules.
- Uses Stage 03 order/payment/product schemas, API standards, and six-collection decision record.
- Uses Stage 04 session verification, buyer RBAC, and ownership helpers.
- Uses Stage 05 product data and public product details.
- Uses Stage 06 approved products and private storage identifiers.
- Aligns with:
  - `../segments/api/REQUIREMENTS.md`
  - `../segments/api/ROUTES.md`
  - `../segments/web/REQUIREMENTS.md`
  - `../segments/web/ROUTES.md`
  - `../segments/web/PAGES.md`
- Do not implement buyer/seller/admin dashboard business screens (Stages 08-10) or AI features (Stage 11). Minimal result pages and download-link generation required by this stage are allowed.

## 4. Existing Project Inspection Instructions (Before Coding)

1. Inspect the repository and confirm Stages 01-06 outputs exist.
2. Read `AGENTS.md`, `PROJECT_STATUS.md`, `REQUIREMENTS_CHECKLIST.md`, this stage file, and both segment docs.
3. Inspect Stage 03 `orders`, `payments`, and `products` schemas and the exact status model.
4. Inspect Stage 04 buyer authorization and session verification middleware.
5. Inspect Stage 06 product approval status and private storage identifier fields.
6. Inspect existing cart/checkout/download route folders and avoid duplicate dynamic segments.
7. Inspect Stripe environment variable names/config without reading secret values.
8. Confirm webhook route can access raw request body before JSON parsing.
9. Record assumptions about single-purchase licensing and status literal mapping before implementation.

## 5. Detailed Implementation Requirements

### 5.1 Shopping Cart

Implement authenticated buyer cart functionality.

Requirements:
- Add approved products.
- Remove products.
- View cart.
- Update cart contents.
- Prevent duplicate product entries.
- Calculate subtotal.
- Display applicable discounts.
- Calculate final amount.
- Only authenticated Buyers can purchase.
- Backend validates cart contents and prices.
- Never trust prices sent by the frontend.

Cart strategy decision:
- Use an **authenticated buyer cart** (no guest checkout in this stage).
- Cart ownership must be derived from the verified session, never from request body.
- For digital products, quantity should normally be fixed to 1 unless documented otherwise; duplicate entries are blocked.

### 5.2 Checkout Page

Canonical route: `/checkout`

Display:
- Purchased products.
- Product thumbnails.
- Individual prices.
- Discounts.
- Subtotal.
- Applicable discounts.
- Final amount.

Before payment, backend must:
- Verify Buyer identity.
- Verify product availability.
- Verify product approval.
- Verify product prices from the database.
- Prevent duplicate or invalid purchases.
- Check whether the Buyer already owns each product if the marketplace uses single-purchase licensing.

Assumption to document:
- Treat digital products as single-purchase licensed by default; block repurchase of already-owned products unless the original assignment specifies multiple purchases.

### 5.3 Stripe Integration

Use Stripe Checkout:

- Backend-created Checkout Sessions only.
- Server-side line-item calculation from database prices.
- Secure Stripe customer references where needed.
- Success URL and Cancel URL configured per environment.
- Webhook endpoint with raw body handling.
- Stripe signature verification.
- Payment status handling.
- Idempotency.

Rules:
- Never expose Stripe secret keys to the frontend.
- Do not create line items from client-provided amounts.
- Do not mark orders paid from frontend redirects.
- Do not fulfill orders before verified payment.
- Use Stripe test mode during development.

### 5.4 Order Processing

Create orders using a reliable payment lifecycle.

Suggested order states:
- Pending Payment
- Paid
- Failed
- Cancelled

Use the exact order and payment status model documented in Stage 03. If Stage 03 literal values differ, document the mapping before coding; do not silently redefine the model.

Rules:
- Create a pending order and payment record before redirecting to Stripe.
- Store Stripe session/payment/charge references and transaction IDs.
- Update status from verified webhook events only.
- Handle delayed and repeated webhook events safely.
- Prevent duplicate webhook processing and duplicate fulfillment.
- Maintain auditable status transitions.

### 5.5 Stripe Webhooks

Implement appropriate Stripe webhook events (for example Checkout Session completion/expiration and asynchronous payment success/failure events where applicable).

Verify:
- Raw request body handling.
- Webhook signature.
- Event authenticity.
- Event idempotency.
- Correct order association using trusted metadata/session reference.
- Payment amount and currency against the stored order.

Use verified payment data to update orders.

Rules:
- Never parse/verify webhooks from re-serialized JSON.
- Reject invalid signatures with safe error responses.
- Treat duplicate event IDs as no-ops after verification.
- Store/use processed event references without adding an unapproved business collection; document the chosen mechanism.

### 5.6 Seller Earnings

For every successfully paid product sale:

- Platform commission = **10%**
- Seller net earnings = **90%**

Calculate from the actual successful sale amount.

Rules:
- Calculate only after verified successful payment.
- Use integer minor units (for example cents) to avoid rounding drift.
- Use a documented deterministic rounding policy; seller net = sale amount - commission so totals always reconcile.
- Maintain an auditable breakdown for each order item:
  - Gross item amount
  - Commission amount/rate
  - Seller net amount
  - Currency
  - Payment reference
- Do not mutate product-level sales/rating fields from client input.

### 5.7 Payment Result Pages

Implement:

- `/payment/success`
- `/payment/failed`
- `/payment/cancelled`

These pages must retrieve actual payment/order status from Express using trusted session/order/payment references.

Rules:
- Never use query parameters as proof of payment.
- Show pending state when webhook confirmation has not yet arrived.
- Provide safe retry/return-to-marketplace actions.
- Do not expose download links until backend confirms paid order + ownership.
- Legacy `/checkout/success` and `/checkout/cancel` redirect to the canonical payment result routes.

### 5.8 Download Authorization

After payment verification:

- Verify authenticated Buyer.
- Verify paid order.
- Verify purchased product ownership.
- Generate a short-lived private download URL.
- Record relevant download activity where supported.

Rules:
- Never expose storage credentials.
- Never expose permanent private file links.
- Deny downloads for pending/failed/cancelled orders.
- Verify file ownership and product association before issuing a link.

## 6. Frontend Requirements

- Next.js App Router + TypeScript.
- Use Stage 02 design system for cart/checkout/result UI.
- Cart page supports view/update/remove with clear totals and discounts.
- Checkout page shows server-verified cart summary and pay action.
- Use React Hook Form/Zod where forms are present.
- Use Sonner for action feedback.
- Show loading, empty, error, retry, and success states.
- Responsive and accessible layouts.
- Do not display or accept Stripe secret keys.
- Result pages fetch status from backend rather than trusting URL params.

## 7. Backend Requirements

- Implement authenticated cart service and endpoints.
- Revalidate cart products, prices, approval, availability, and duplicate ownership at checkout start.
- Create Stripe Checkout Sessions server-side.
- Persist pending order/payment records before checkout redirect.
- Implement webhook route with raw body and signature verification.
- Implement idempotent webhook processing.
- Implement status transitions from verified events only.
- Implement commission/net earnings calculation with auditable breakdown.
- Implement download-link authorization after verified payment.
- Document Stripe environment variables and webhook configuration.

## 8. Database Requirements

Use Stage 03 collections only:

- `users` — buyer identity.
- `products` — approved product, price, discount, private storage identifier.
- `orders` — buyer, embedded purchased items, price snapshots, discounts, subtotal/total, order/payment status, Stripe references.
- `payments` — payment status, Stripe references, amount/currency, processed event references, audit metadata.
- `reviews` — read-only for product rating display; do not modify here.

Rules:
- No new business collection for cart/events/earnings without explicit verification.
- Store cart state either in a documented existing mechanism or in-memory/session-backed server state that does not create an unapproved business collection; document the decision.
- Store webhook event/idempotency references in payment/order records or another documented existing location.
- Store commission/net breakdown embedded in order item/payment records.

## 9. Security Requirements

- Never trust client prices, product IDs with prices, ownership IDs, or payment status query params.
- Verify Stripe webhook signature using raw body.
- Verify amount/currency/event association before updating orders.
- Enforce buyer ownership on every cart/checkout/order/payment/download operation.
- Keep Stripe secret keys and webhook secrets in environment variables.
- Avoid duplicate fulfillment through idempotency.
- Return safe errors; log details server-side.
- Use Stripe test mode in development.

## 10. UI/UX Requirements

- Premium, cinematic, minimal, modern, consistent, responsive, accessible.
- Cart clearly shows discounts and final amount.
- Checkout summary matches server-calculated values.
- Pending payment states are understandable and non-alarming.
- Failed/cancelled pages offer clear retry/return actions.
- Download actions appear only when backend confirms paid ownership.
- Use confirmation where appropriate for destructive cart actions.

## 11. API Routes (Stage 07)

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| GET | `/api/v1/cart` | Yes | Buyer | View cart | Server-owned cart |
| POST | `/api/v1/cart/items` | Yes | Buyer | Add approved product | No duplicate entries |
| PATCH | `/api/v1/cart/items/:itemId` | Yes | Buyer | Update cart item | Server validates |
| DELETE | `/api/v1/cart/items/:itemId` | Yes | Buyer | Remove cart item | Ownership enforced |
| DELETE | `/api/v1/cart` | Yes | Buyer | Clear cart | After documented flow |
| POST | `/api/v1/checkout/session` | Yes | Buyer | Create Stripe Checkout Session | Server calculates line items |
| GET | `/api/v1/checkout/session/:sessionId` | Yes | Buyer | Safe session status lookup | Ownership enforced |
| POST | `/api/v1/webhooks/stripe` | No (signature) | Stripe | Stripe webhook receiver | Raw body + signature verification |
| GET | `/api/v1/orders/me` | Yes | Buyer | Buyer orders | Pagination/status filter |
| GET | `/api/v1/orders/me/:orderId` | Yes | Buyer | Buyer order detail | Ownership enforced |
| GET | `/api/v1/payments/:paymentId` | Yes | Buyer/Admin | Actual payment status | Used by result pages |
| GET | `/api/v1/seller/orders` | Yes | Seller | Seller-scoped order items | For earnings context |
| GET | `/api/v1/seller/earnings` | Yes | Seller | Net earnings summaries | Verified sales only |
| GET | `/api/v1/admin/payments` | Yes | Admin | Payment records | Audit/support |
| POST | `/api/v1/downloads/:productId/link` | Yes | Buyer | Generate short-lived private URL | Verify paid ownership |
| GET | `/api/v1/admin/download-logs` | Yes | Admin | Download activity (optional) | Only if logging implemented |

## 12. Web Routes / Pages (Stage 07)

| Route | Access | Purpose | Key UI/Behavior Requirements |
|---|---|---|---|
| `/cart` | Authenticated Buyer | View/update cart | Approved products, subtotal, discounts, final amount |
| `/checkout` | Authenticated Buyer | Checkout review/pay | Server-verified summary and Stripe Checkout handoff |
| `/payment/success` | Authenticated Buyer | Payment success result | Fetch real status from Express; show pending/paid state; no query-param proof |
| `/payment/failed` | Authenticated Buyer | Payment failure result | Fetch real status; safe retry/return actions |
| `/payment/cancelled` | Authenticated Buyer | Cancelled checkout result | Fetch real status; cart preserved when appropriate |
| `/checkout/success` | Authenticated (legacy) | Old success path | Redirect to `/payment/success` |
| `/checkout/cancel` | Authenticated (legacy) | Old cancel path | Redirect to `/payment/cancelled` |

## 13. API Integration Requirements

- Use Stripe Checkout Sessions created only on the backend.
- Webhook configuration must be documented for development and production.
- Document environment variable names (no values):
  - `STRIPE_SECRET_KEY`
  - `STRIPE_WEBHOOK_SECRET`
  - `STRIPE_SUCCESS_URL`
  - `STRIPE_CANCEL_URL`
  - `NEXT_PUBLIC_APP_URL` or documented equivalent
  - Optional `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` only if frontend code requires it
- Never include secret values in documentation or client bundles.
- Payment result pages call Express for status.
- Use Stripe test mode during development.

## 14. Testing Requirements

Perform and record:

- [ ] Successful payment creates paid order/payment via verified webhook.
- [ ] Failed payment updates status correctly.
- [ ] Cancelled checkout updates/preserves state correctly.
- [ ] Invalid webhook signature is rejected.
- [ ] Duplicate webhook is idempotent and does not duplicate fulfillment.
- [ ] Incorrect amount/currency is rejected or flagged.
- [ ] Unapproved product cannot enter cart/checkout.
- [ ] Unauthorized purchase is blocked.
- [ ] Duplicate order fulfillment is prevented.
- [ ] Frontend-provided prices are ignored.
- [ ] Buyer already owning a product cannot repurchase under single-purchase licensing.
- [ ] Download URL requires authenticated buyer, paid order, and ownership.
- [ ] Seller earnings reflect only verified successful sale amounts.
- [ ] Commission/net breakdown reconciles to sale total.
- [ ] No private storage credentials or permanent links are exposed.

## 15. Acceptance Criteria

1. A Buyer receives downloadable access only after the backend confirms successful payment.
2. Seller earnings reflect only verified successful transactions.
3. Prices/amounts are calculated server-side and never trusted from the frontend.
4. Stripe Checkout Sessions are backend-created.
5. Webhook signature verification and idempotency work.
6. Orders/payments use the Stage 03 status model and maintain transaction references.
7. Payment result pages retrieve actual status from Express.
8. Cart prevents duplicate product entries and supports update/remove/view.
9. 10% commission / 90% seller net is auditable per order item.
10. Short-lived private download URLs are issued only after verified paid ownership.
11. Stripe environment variables and webhook configuration are documented.
12. No dashboards/AI features were implemented prematurely.

## 16. Documentation Update Instructions

After implementation (future), update:

- `../PROJECT_STATUS.md` — Stage 07 status, summary, tests, issues.
- `../REQUIREMENTS_CHECKLIST.md` — cart, payment, download, dashboard-data requirements touched.
- `../segments/api/REQUIREMENTS.md` — Stage 07 API requirements.
- `../segments/api/ROUTES.md` — cart/checkout/webhook/order/payment/download/earnings routes.
- `../segments/web/REQUIREMENTS.md` — Stage 07 frontend requirements.
- `../segments/web/ROUTES.md` and `../segments/web/PAGES.md` — checkout/payment result routes and legacy redirects.
- Stage 03 schema/order-status documentation if status literals/order-item breakdown fields are clarified.
- Create/update `STRIPE_CONFIGURATION.md` in backend docs with env var names, webhook URL config, event list, and local/production setup steps (no secret values).

## 17. Expected Completion Report

Provide a report containing:

- Stage: `07 - Cart, Checkout and Stripe Payments`
- Status: Completed / Blocked / Partially Completed
- Files created/modified (paths)
- Cart strategy and validation summary
- Checkout calculation approach
- Stripe Checkout + webhook configuration summary (no secrets)
- Order/payment lifecycle and status literals used
- Idempotency approach and processed-event storage location
- Seller earnings calculation/rounding policy and audit fields
- Payment result page behavior
- Download authorization flow
- Tests performed with results
- Outstanding issues/assumptions (single-purchase licensing, cart/event storage)
- Confirmation that no dashboards or AI features were implemented
