# API Segment (Backend)

This segment covers the **DoomMart backend/API** implementation scope. It is a documentation segment for future development (not an instruction to build now).

## Scope

- Node.js + Express.js + TypeScript API
- MongoDB Atlas data access (Mongoose or equivalent schema layer)
- Better Auth server-side integration and session verification
- RBAC enforcement (buyer, seller, admin)
- Product, seller, order, payment, and download business logic
- Stripe Checkout session creation and webhook handling
- Secure digital download authorization and signed/controlled access
- Gemini API integration endpoints/services (recommendations)
- Validation (Zod), logging, error handling, and security controls

## Key Responsibilities

- Expose stable, validated REST API endpoints for the web app.
- Enforce all authorization and ownership checks server-side.
- Protect secrets and verify third-party callbacks (Stripe webhooks).
- Persist auditable records for payments/orders/admin actions.

## Related Stages

Primary: 01, 03, 04, 06, 07, 09, 10, 11, 12  
Supporting: 05, 08 (API contracts consumed by web)

## Stage Requirement Files

- `STAGE-02-DESIGN-SYSTEM-REQUIREMENTS.md` — Stage 02 API segment requirements/routes note (no API routes/pages required)
- `STAGE-03-DATABASE-BACKEND-REQUIREMENTS.md` — Stage 03 database/backend architecture requirements, routes, and docs
- `STAGE-04-AUTH-RBAC-REQUIREMENTS.md` — Stage 04 Better Auth, sessions, and RBAC requirements/routes
- `STAGE-05-PUBLIC-MARKETPLACE-REQUIREMENTS.md` — Stage 05 public product/creator/review API requirements/routes
- `STAGE-06-SELLER-MANAGEMENT-REQUIREMENTS.md` — Stage 06 application/category/upload/product/admin API requirements
- `STAGE-07-STRIPE-PAYMENT-REQUIREMENTS.md` — Stage 07 cart/checkout/webhook/order/payment/download requirements
- `STAGE-08-BUYER-DASHBOARD-REQUIREMENTS.md` — Stage 08 buyer-scoped overview/purchases/reviews/profile/download API requirements
- `STAGE-09-SELLER-DASHBOARD-REQUIREMENTS.md` — Stage 09 seller-scoped aggregation/sales/earnings/reviews/profile API requirements
- `STAGE-10-ADMIN-DASHBOARD-REQUIREMENTS.md` — Stage 10 admin overview/user/application/product/order/payment/review/audit API requirements
- `STAGE-11-AI-ADVANCED-CHALLENGES-REQUIREMENTS.md` — Stage 11 Gemini recommendation API/security and advanced challenge verification requirements

## Rules

- Follow the single root `AGENTS.md` for all permanent rules.
- Do not implement frontend UI in this segment.
- Do not invent missing assignment requirements; flag ambiguities (including the six-business-collection requirement) for verification.
