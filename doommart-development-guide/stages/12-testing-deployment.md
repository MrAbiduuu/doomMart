# Stage 12 — Final Audit, Hardening and Production Deployment

> **Documentation-only prompt for future implementation.** This file is an instruction for an AI coding agent. Do not execute it as part of this documentation task.

## 1. Stage Objective

Act as a senior QA engineer, DevOps engineer, and application security auditor. Inspect the entire DoomMart repository, compare the implemented application against the original assignment, verify every mandatory feature with evidence, fix confirmed vulnerabilities and defects, prepare both repositories for production deployment (frontend on Vercel, backend on Railway or Render), and produce the final audit, documentation, and submission materials. Do not assume a feature is complete merely because UI exists.

## 2. Why This Stage Is Necessary

- Proves implemented behavior matches the original assignment rather than documentation assumptions.
- Closes security gaps in RBAC, ownership, downloads, payments, and admin actions before launch.
- Verifies production builds, deployments, direct navigation, authenticated refresh, and asset loading.
- Ensures environment variables, trusted origins, CORS, webhooks, and storage credentials are configured safely without committing secrets.
- Produces the evidence-based final report and submission checklist required for assignment handoff.

## 3. Dependencies

- Requires Stages 01-11.
- Follows `../AGENTS.md` as the single source of permanent rules.
- Uses the original assignment as the authoritative source for the requirement audit; this guide is not authoritative where it conflicts.
- Uses `../REQUIREMENTS_CHECKLIST.md`, `../PROJECT_STATUS.md`, and all stage prompts as cross-check inputs.
- Uses:
  - `../REQUIREMENT-TRACKING-TEMPLATE.md`
  - `../FINAL-AUDIT-REPORT-TEMPLATE.md`
  - `../SUBMISSION-CHECKLIST-TEMPLATE.md`
  - `../segments/api/README-TEMPLATE.md`
  - `../segments/web/README-TEMPLATE.md`
  - `../segments/api/STRIPE-CONFIGURATION-TEMPLATE.md`
- No new application features should be introduced in this stage; fix defects and document limitations honestly.

## 4. Existing Project Inspection Instructions (Before Coding)

1. Inspect the full repository, both app folders, and all documentation.
2. Read the original assignment itself; do not rely only on this guide's interpretation.
3. Read `AGENTS.md`, `PROJECT_STATUS.md`, `REQUIREMENTS_CHECKLIST.md`, all stage prompts, and both segment docs.
4. Confirm which stages were actually implemented versus documented only; do not treat documentation as implementation evidence.
5. Inspect git history in each repository for commit count and message quality; do not fabricate history.
6. Inspect environment configuration by variable name only; never print secret values.
7. Inspect deployment configuration files without exposing credentials.
8. Record every missing, partial, or unverifiable requirement rather than silently skipping it.

## 5. Detailed Implementation Requirements

### 5.1 Requirement Audit

- Read the original assignment and compare it line-by-line against the implemented application.
- Create a requirement tracking report using `../REQUIREMENT-TRACKING-TEMPLATE.md`.
- Classify each requirement as:
  - Complete
  - Partially Complete
  - Missing
  - Failed Verification
- Verify all public pages, protected pages, dashboards, and mandatory backend features.
- Attach evidence (test result, screenshot reference, log reference, commit reference) for each classification.
- Do not silently skip missing requirements; list them with owner/next action.

### 5.2 Frontend Testing

Test all pages:
- Homepage, Explore Products, Product Details, Seller Public Profile, Become a Seller, About, Contact, Login, Registration, Privacy, Terms.
- Profile, Checkout, Payment result pages, Unauthorized, Not Found.
- Buyer Dashboard, Seller Dashboard, Admin Dashboard.

Verify:
- Direct navigation and browser refresh.
- Responsive layout and mobile navigation.
- Navigation links and role-aware menus.
- Search, filters, sorting, and pagination.
- Forms and validation feedback.
- Loading, empty, error, and boundary states.

### 5.3 Authentication Testing

Verify:
- Email/password registration.
- Google login.
- Session persistence across refresh.
- Logout.
- Role-based redirects.
- Protected route refresh.
- Expired session handling.
- Blocked user access.

Critical rule:
- A logged-in user must not be redirected to login simply because a private page was refreshed; fix session hydration/verification bugs if observed.

### 5.4 Authorization and Security Audit

Test and fix:
- Buyer accessing Seller endpoints.
- Buyer accessing Admin endpoints.
- Seller accessing Admin endpoints.
- Cross-user order access.
- Cross-seller product access.
- Unauthorized profile updates.
- Role manipulation attempts.
- Account blocking behavior.
- Last active Admin protection.
- Unauthorized digital downloads.

Fix confirmed vulnerabilities; re-test after each fix and record evidence.

### 5.5 Stripe Testing

Use Stripe test mode. Verify:
- Checkout Session creation (backend only).
- Correct product prices and order totals from server-side calculation.
- Webhook signature validation with raw body.
- Successful payment, failed payment, cancelled payment.
- Duplicate webhook handling and idempotency.
- Order fulfillment only after verified webhook.
- Seller commission (10%) and net earnings (90%).
- Buyer download authorization after verified payment.

### 5.6 Backend and Database Audit

Verify:
- MongoDB connection and environment configuration.
- API response formats and status codes.
- Request validation and safe error handling.
- CORS configuration and allowlist.
- Pagination, search, filtering, sorting.
- Aggregation results and query performance.
- Database indexes (including compound indexes based on real query patterns).
- Rate limiting on sensitive/search-heavy endpoints.

### 5.7 AI Testing

Verify:
- Gemini API connectivity.
- Recommendation relevance using example queries.
- Approved-product-only filtering.
- Invalid response handling and product ID verification.
- Timeout handling.
- Rate limiting.
- API key security (server-side only).

### 5.8 Performance and Accessibility

Check:
- Unnecessary client components.
- Excessive API requests.
- Unoptimized images.
- Unnecessary rerenders.
- Snowfall animation performance.
- Layout shifts.
- Mobile navigation.
- Keyboard navigation.
- Accessible contrast.
- Reduced-motion behavior.

Optimize only where needed without breaking existing features.

### 5.9 Production Deployment

Prepare frontend for Vercel and backend for Railway or Render.

Configure (names only in docs; values only in deployment dashboards):
- Production API URL and frontend URL.
- MongoDB Atlas network access.
- Better Auth production configuration and trusted origins.
- Secure cookies.
- Stripe production keys and production webhook.
- Gemini API key.
- Private storage credentials.
- CORS allowlist.

Never commit secrets.

Verify after deployment:
- No CORS errors.
- No unexpected 404 errors.
- No 504 errors.
- No broken API routes.
- Direct navigation works.
- Private route refresh works.
- Production assets load correctly.

### 5.10 Documentation

Prepare complete README files for both repositories using the templates:
- `../segments/web/README-TEMPLATE.md`
- `../segments/api/README-TEMPLATE.md`
- `../segments/api/STRIPE-CONFIGURATION-TEMPLATE.md`

Each README must include:
- Project name and purpose.
- Live URL and repository links.
- Features.
- Technology stack and NPM packages.
- Installation instructions.
- Environment variables (names only).
- Local development instructions.
- API documentation.
- Database architecture.
- Authentication architecture.
- Stripe integration.
- AI integration.
- Deployment instructions.

### 5.11 Git Commit Audit

Verify:
- At least 20 meaningful frontend commits.
- At least 12 meaningful backend commits.
- Descriptive commit messages.
- No fabricated history.
- No secrets in Git history.
- No accidental build artifacts committed.

If counts are insufficient, complete meaningful pending work and commit it honestly; never manufacture commits.

### 5.12 Final Submission

Prepare a final submission checklist using `../SUBMISSION-CHECKLIST-TEMPLATE.md` containing:
- Admin Email.
- Admin Password.
- Live Site URL.
- Frontend GitHub Repository.
- Backend GitHub Repository.

Use actual configured credentials and URLs only. Do not expose Admin credentials in public README files.

## 6. Frontend Requirements

- Verify production build passes with no blocking warnings that affect behavior.
- Verify all routes render on direct navigation and refresh.
- Fix navigation, guard, and hydration issues discovered during testing.
- Verify responsive/accessibility checks and record evidence.
- Do not add new product features; focus on correctness and hardening.

## 7. Backend Requirements

- Verify production build/start command and health endpoint.
- Fix validation, error handling, CORS, pagination, aggregation, index, and rate-limit issues found.
- Re-run auth/RBAC/ownership security tests after each fix.
- Verify webhook raw-body handling and signature verification in production configuration.
- Document environment variable names and deployment configuration without values.

## 8. Database Requirements

- Confirm MongoDB Atlas connectivity and network access rules.
- Verify all Stage 03 collections and indexes exist and are used by real queries.
- Inspect query performance with available tooling; record findings.
- Do not introduce new collections in this stage; document any schema limitation as a finding.

## 9. Security Requirements

- Never commit or expose secrets, credentials, webhook secrets, or Admin passwords.
- Fix all confirmed authorization/ownership vulnerabilities before deployment.
- Verify blocked users cannot authenticate or access protected resources.
- Verify last-active-Admin protection and role transition validation.
- Verify private downloads require verified payment and ownership.
- Verify Gemini key is server-side only.
- Document residual risks explicitly rather than hiding them.

## 10. UI/UX and Evidence Requirements

- Record direct-navigation/refresh evidence per page.
- Record responsive and keyboard/contrast/reduced-motion checks.
- Record loading/empty/error/boundary states where applicable.
- Evidence may be test output, structured notes, or screenshot references; no fabricated results.

## 11. API Routes (Stage 12)

No new API routes are introduced in Stage 12. Verify existing routes from Stages 03-11:
- Auth/session and RBAC routes.
- Public product/creator/review routes.
- Seller application/product routes.
- Cart/checkout/webhook/order/payment/download routes.
- Buyer/seller/admin dashboard routes.
- AI recommendation routes.

Record broken or unverifiable routes as findings with status.

## 12. Web Routes / Pages (Stage 12)

No new web routes/pages are introduced in Stage 12. Verify all routes from Stages 04-11, including:
- Public pages, auth pages, cart/checkout/payment results.
- Buyer/Seller/Admin dashboards.
- `/ai/recommendations`.
- Unauthorized and Not Found.

Record any route that fails direct navigation/refresh as a finding.

## 13. API Integration Requirements

- All deployed frontend API calls must target the configured production API URL.
- No client-side secrets or privileged logic.
- API responses must follow documented standardized shapes and status codes.
- Verify no unexpected 404/504 errors in deployed environment.

## 14. Testing Requirements

Perform and record all audits from sections 5.1-5.8 with evidence:
- Requirement classification report.
- Frontend page matrix.
- Auth matrix.
- RBAC/ownership security matrix.
- Stripe test-mode matrix.
- Backend/database audit notes.
- AI test notes.
- Performance/accessibility notes.
- Post-deployment smoke test results.

Use `../FINAL-AUDIT-REPORT-TEMPLATE.md` for the consolidated report.

## 15. Acceptance Criteria

1. All mandatory assignment requirements are implemented or explicitly documented as limitations.
2. Critical security tests pass and confirmed vulnerabilities are fixed.
3. Production builds pass.
4. Authentication works after refresh.
5. Stripe payments are verified by Express webhooks.
6. Digital downloads are protected.
7. Dashboards use actual database data.
8. AI recommendations work with real products.
9. Search, filtering, and pagination work.
10. Both deployments are accessible.
11. Documentation is complete.
12. Remaining limitations are explicitly documented.
13. Final audit report includes evidence for each verified requirement.

## 16. Documentation Update Instructions

After audit/deployment (future), complete:

- `../PROJECT_STATUS.md` — final statuses, dates, tests, issues per stage.
- `../REQUIREMENTS_CHECKLIST.md` — verified classifications and residual limitations.
- `../REQUIREMENT-TRACKING-TEMPLATE.md` copy — final requirement tracking report.
- `../FINAL-AUDIT-REPORT-TEMPLATE.md` copy — final audit report with evidence.
- `../SUBMISSION-CHECKLIST-TEMPLATE.md` copy — final submission details (store securely, not in public README).
- `../segments/web/README-TEMPLATE.md` copy — frontend repository README.
- `../segments/api/README-TEMPLATE.md` copy — backend repository README.
- `../segments/api/STRIPE-CONFIGURATION-TEMPLATE.md` copy — Stripe env names/webhook setup (no secrets).

## 17. Expected Completion Report

Provide a report containing:

- Stage: `12 - Final Audit, Hardening and Production Deployment`
- Status: Completed / Blocked / Partially Completed
- Files created/modified (paths)
- Requirement audit classification summary (Complete/Partial/Missing/Failed) with evidence references
- Frontend/auth/RBAC/Stripe/backend/AI test matrices summary
- Confirmed vulnerabilities fixed and re-test results
- Performance/accessibility fixes
- Production deployment URLs and platforms (no credentials)
- Post-deployment smoke test results (404/504/CORS/refresh/assets)
- Git commit counts for frontend/backend
- README/documentation completion status
- Final submission checklist status (credentials stored securely, not in public docs)
- Remaining limitations and residual risks explicitly listed
- Confirmation that no secrets were committed or exposed
