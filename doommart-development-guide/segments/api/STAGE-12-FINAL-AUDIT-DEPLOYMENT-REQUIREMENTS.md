# Stage 12 Requirements — Final Audit & Deployment (API Segment)

> Documentation-only. No application code should be created by this document.

## Source

- Stage prompt: `../../stages/12-testing-deployment.md`
- Global rules: `../../AGENTS.md`

## Scope

Audit and harden the deployed backend: security/RBAC, Stripe/webhooks, database/indexes/aggregation, API response formats, CORS, rate limiting, AI endpoint safety, deployment configuration, and backend repository documentation.

## API Requirements (Stage 12)

### Audit & Verification
- [ ] Compare original assignment requirements against implemented APIs; classify Complete/Partial/Missing/Failed Verification.
- [ ] Verify all routes from Stages 03-11; record broken routes as findings.
- [ ] Verify standardized response formats, status codes, validation, and safe errors.
- [ ] Verify MongoDB connection, indexes (including compound), aggregation results, and query performance.
- [ ] Verify CORS allowlist, pagination/search/filter/sort, and rate limiting.

### Security
- [ ] Test buyer→seller/admin, seller→admin, cross-user orders, cross-seller products, profile updates, role manipulation, blocking, last-admin protection, unauthorized downloads.
- [ ] Fix confirmed vulnerabilities and re-test with evidence.
- [ ] Never commit secrets or Admin credentials.

### Stripe & AI
- [ ] Test-mode: session creation, server prices/totals, raw-body webhook signature, success/failure/cancel, duplicate webhook idempotency, fulfillment, 10%/90% commission, download authorization.
- [ ] AI: Gemini connectivity, approved-only results, invalid response handling, timeouts, rate limiting, API key server-side only.

### Deployment & Docs
- [ ] Backend deploy target: Railway or Render; document env var names only.
- [ ] Use `README-TEMPLATE.md` and `STRIPE-CONFIGURATION-TEMPLATE.md` for backend repository docs.
- [ ] Verify health endpoint, no unexpected 404/504, CORS errors, and webhook configuration.
- [ ] Git history: at least 12 meaningful backend commits; no fabricated history or secrets.

## Explicit Non-Goals

- No new features (Stage 12 is audit/hardening/deployment only).
- No secret values in docs or client bundles.
- No fabricated test evidence or commit history.
