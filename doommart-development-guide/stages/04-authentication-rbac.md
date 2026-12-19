# Stage 04 — Better Auth, Sessions and RBAC

> **Documentation-only prompt for future implementation.** This file is an instruction for an AI coding agent. Do not execute it as part of this documentation task.

## 1. Stage Objective

Act as a senior full-stack authentication and application security engineer. Implement complete DoomMart authentication using **Better Auth** and its **MongoDB Adapter**, then enforce authorization independently in Express with reusable, server-side RBAC middleware. Deliver registration, login, Google social login, logout, persistent session handling, protected routes, role-aware frontend navigation, and security tests.

## 2. Why This Stage Is Necessary

- Marketplace, seller, buyer, admin, checkout, and download flows require trusted identity and roles.
- Registration must never allow users to self-assign privileged roles.
- Express must verify identity and authorization independently of the frontend.
- Better Auth/session behavior must be documented precisely to avoid unsupported custom token assumptions.
- Account blocking, last-admin protection, and seller-role rules must be server-enforced before dashboards and payments are built.

## 3. Dependencies

- Requires Stage 01 (Project Foundation and Repository Setup).
- Requires Stage 02 (Design System and Global UI) for login/registration UI primitives and layout shells.
- Requires Stage 03 (Database Design and Backend Architecture) for `users`, account status, role fields, validation, and API conventions.
- Follows `../AGENTS.md` as the single source of permanent rules.
- Aligns with:
  - `../segments/api/REQUIREMENTS.md`
  - `../segments/api/ROUTES.md`
  - `../segments/web/REQUIREMENTS.md`
  - `../segments/web/ROUTES.md`
  - `../segments/web/PAGES.md`
- Do not implement seller application business workflow (Stage 06), payments (Stage 07), or dashboard business data/screens (Stages 08-10) prematurely.

## 4. Existing Project Inspection Instructions (Before Coding)

1. Inspect the repository structure and confirm Stage 01-03 outputs exist.
2. Read `AGENTS.md`, `PROJECT_STATUS.md`, `REQUIREMENTS_CHECKLIST.md`, this stage file, and both segment requirement/route documents.
3. Locate existing auth configuration, Better Auth dependencies, MongoDB adapter setup, Express app entrypoint, Next.js layouts, and route folders.
4. Inspect Stage 03 `users` schema and Better Auth internal persistence documentation; confirm where role and account status are stored.
5. Confirm existing env/config conventions and development/production URL variables without reading or exposing secret values.
6. Confirm available UI primitives from Stage 02 (buttons, inputs, forms, toasts, loading/error states).
7. Check official/documented Better Auth capabilities available in the installed version. If a capability is not documented, do not invent a custom token flow; record the limitation.
8. Record ambiguities in the completion report before making assumptions.

## 5. Detailed Implementation Requirements

### 5.1 Registration

Implement registration with:

- Name
- Email
- Profile photo URL or supported image upload
- Password

Validation requirements:

- All listed fields are collected and validated. If profile image handling is not supported by current configuration, accept a valid URL and document the decision rather than inventing an upload system.
- Valid email format.
- Password minimum 6 characters.
- Password contains at least one uppercase letter.
- Password contains at least one lowercase letter.
- Validation must exist server-side and be mirrored in the client form.
- Do not accept `role`, `accountStatus`, ownership IDs, or privileged flags from the registration request.
- New registrations receive the `buyer` role from trusted server-side logic.
- Do not allow role selection during registration.

### 5.2 Login and Session Lifecycle

Implement:

- Email/password login.
- Google social login.
- Logout.
- Persistent sessions.
- Session expiration handling.
- Login error feedback.
- Success notifications.

Explicit non-goals:

- Do not implement email verification.
- Do not implement forgot-password or password reset.

### 5.3 Better Auth Configuration

Use:

- Better Auth server configuration.
- MongoDB Adapter.
- Secure cookie configuration.
- Correct trusted origins.
- Proper development URLs.
- Proper production URLs.
- Documented Better Auth capabilities only.

Requirements:

- Do not assume custom JWT behavior that Better Auth does not document.
- Do not hand-issue unsupported tokens.
- Document the exact Better Auth mount path and client `baseURL` so web and Express agree.
- Document how Better Auth persists sessions/users internally and how that links to the Stage 03 `users` business record.
- Ensure credentials, callback URLs, and secrets are environment variables only.

### 5.4 Express Authentication Integration

Implement a documented, supported mechanism for Express to verify Better Auth-issued sessions or JWTs.

Build reusable middleware:

- `verifyToken`
- `verifyAdmin`
- `verifySeller`
- `verifyBuyer`
- `verifyActiveAccount`

Rules:

- Use the supported Better Auth server verification approach for the installed version (for example, server-side session retrieval via Better Auth API using request headers, or another officially documented mechanism).
- `verifyToken` must be a thin wrapper around the documented verification mechanism, not custom claim parsing.
- Extract identity and role only from verified server-side authentication data plus trusted database records.
- Never trust:
  - `req.body.userId`
  - Frontend role values
  - URL-supplied identity as authorization
  - Unverified JWT claims
- Middleware order must be deterministic: verify session first, then active account status, then role, then ownership where applicable.
- Failed verification must return standardized Stage 03 error responses with safe messages.

### 5.5 Role-Based Authorization

Exactly three roles are allowed:

- Admin (`admin`)
- Seller (`seller`)
- Buyer (`buyer`)

Implement:

- Protected API routes.
- Role restrictions.
- Resource ownership checks.
- Account blocking.
- Safe role changes.
- Last active Admin protection.

Rules:

- Seller permissions are granted only after approved application processing (business workflow belongs to Stage 06; this stage only enforces the rule and provides server-side safeguards).
- Buyer role is the only self-registration role.
- Account blocking uses the Stage 03 `accountStatus` field and `verifyActiveAccount`.
- Role changes must be server-derived and admin-authorized where exposed later; never accept role changes from arbitrary clients.
- Last active Admin protection: prevent demoting, blocking, or deleting the final active admin account.
- Do not add a fourth role or implicit role.

## 6. Frontend Requirements

Create:

- Auth provider/integration using Better Auth client capabilities.
- Login page.
- Registration page.
- Protected route handling.
- Role-aware navigation.
- Dashboard redirects.
- Session loading states.
- Logout action.

Behavior:

- Unauthenticated users visiting private routes are redirected to login.
- Preserve the intended destination URL when redirecting to login, using safe internal paths only (prevent open redirects).
- After login, return users to their intended destination when valid; otherwise apply role-aware dashboard redirects.
- Authenticated users must remain authenticated after refreshing private routes by relying on server-verifiable session state.
- Show session loading state while auth status is resolving; avoid flashing protected content.
- Role-aware navigation shows only routes allowed for the verified role.
- Login errors and success notifications use Sonner and accessible inline feedback.
- Do not build buyer/seller/admin dashboard business screens in this stage; only redirects, guards, and navigation behavior.

## 7. Backend Requirements

- Configure Better Auth with MongoDB Adapter.
- Mount Better Auth handler routes using the documented Express integration.
- Implement session verification middleware and RBAC middleware.
- Add account status enforcement using Stage 03 user schema.
- Add server-side registration role assignment.
- Add safe role-change service logic with last-active-admin protection.
- Add ownership-check helpers that later stages can reuse (seller owns product, buyer owns order/download).
- Document the exact Better Auth-to-Express verification mechanism.

## 8. Database Requirements

- Use Stage 03 `users` business collection fields:
  - role
  - account status
  - name
  - email
  - profile image
  - phone
  - bio
  - created date
- Use Better Auth internal collections for auth persistence as documented in Stage 03.
- Do not add new business collections in Stage 04.
- Do not silently modify the six-business-collection decision record; if auth persistence requires changes, document them as Better Auth internal infrastructure.

## 9. Security Requirements

- Validate all registration/login inputs server-side.
- Never accept role, userId, or ownership IDs from client input for authorization.
- Never store plaintext passwords.
- Use secure cookies and trusted origins.
- Prevent unsafe redirects after login.
- Enforce account blocking server-side.
- Protect last active admin from demotion/blocking/deletion.
- Return safe errors; do not reveal whether an email exists through detailed login errors where avoidable.
- Log auth/security events server-side without secrets or passwords.

## 10. UI/UX Requirements

- Preserve DoomMart design identity from Stage 02.
- Login/registration pages must be responsive and accessible.
- Show validation errors inline and via toasts where appropriate.
- Show loading/disabled states during auth actions.
- Show clear messages for invalid credentials, blocked accounts, expired sessions, and success.
- Do not expose role selection controls to users.

## 11. API Routes (Stage 04)

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| ALL | `/api/v1/auth/*` | Mixed | Public/Authenticated | Better Auth handler routes | Mount exactly per documented Better Auth Express integration |
| GET | `/api/v1/auth/session` | Yes | Any authenticated | Current session context | Used by web auth provider |
| POST | `/api/v1/auth/sign-out` | Yes | Any authenticated | End session | Must invalidate Better Auth session |
| GET | `/api/v1/me` | Yes | Any authenticated | Current trusted identity/role/status | Derived server-side; never from request body |

Do not implement seller/admin business endpoints in Stage 04. RBAC middleware must be tested directly and reused in later stages.

## 12. Web Routes / Pages (Stage 04)

| Route | Access | Purpose | Key UI/Behavior Requirements |
|---|---|---|---|
| `/sign-in` | Public (redirect if authenticated) | Login page | Email/password + Google login, safe callback URL handling, errors/success feedback |
| `/sign-up` | Public (redirect if authenticated) | Registration page | Name, email, profile image URL/upload path, password, server-assigned buyer role |
| `/auth/callback` | Public/Auth system | Social/callback return handling | Loading state, safe redirect, no sensitive data in URL |
| `/sign-out` | Authenticated | Logout action/page | End session and redirect safely |
| `/unauthorized` | Public | Access denied page | Use for invalid role/blocked account messaging |
| `/dashboard` | Authenticated | Role-aware redirect hub | Redirect buyer/seller/admin to their role dashboard; no business content in this stage |

## 13. API Integration Requirements

- Web auth client must use the same Better Auth baseURL/mount path documented by Express.
- Session state must be verified server-side on protected API requests.
- Google social login must use configured callback URLs for development and production.
- No Stripe, Gemini, S3, or product/cart API integration in this stage.

## 14. Testing Requirements

Perform and record:

- [ ] Missing token/session is rejected.
- [ ] Invalid token/session is rejected.
- [ ] Expired session is rejected and handled in UI.
- [ ] Buyer accessing Seller API/middleware is rejected.
- [ ] Seller accessing Admin API/middleware is rejected.
- [ ] Blocked account is rejected by `verifyActiveAccount`.
- [ ] Modified role in request body is ignored/rejected and cannot escalate privileges.
- [ ] Modified user ID in request body/URL is ignored/rejected for authorization.
- [ ] Unauthenticated private web route redirects to login and preserves safe destination URL.
- [ ] Authenticated user remains authenticated after refreshing a private route.
- [ ] Google login callback works with documented development/production URLs.
- [ ] Logout invalidates session and protected requests fail afterward.
- [ ] Last active admin protection behaves correctly in service-level test.

## 15. Acceptance Criteria

1. Registration works with required fields and validation rules.
2. New registrations always receive Buyer role from trusted server-side logic.
3. Role selection is impossible during registration.
4. Email/password login, Google social login, and logout work.
5. Sessions persist and expire correctly.
6. Better Auth uses MongoDB Adapter with secure configuration.
7. Express independently verifies sessions using documented Better Auth capabilities.
8. `verifyToken`, `verifyAdmin`, `verifySeller`, `verifyBuyer`, and `verifyActiveAccount` exist and are reusable.
9. Identity and role are never trusted from client input.
10. Exactly three roles exist: Admin, Seller, Buyer.
11. Protected API routes and role restrictions work.
12. Account blocking and last-active-admin protection are enforced.
13. Frontend auth provider, pages, guards, redirects, loading states, and logout work.
14. Intended destination URLs are preserved safely.
15. Exact Better Auth-to-Express verification mechanism is documented.
16. No email verification, forgot-password, payment, application workflow, or dashboard business features were implemented.

## 16. Documentation Update Instructions

After implementation (future), update:

- `../PROJECT_STATUS.md` — Stage 04 status, summary, tests, issues.
- `../REQUIREMENTS_CHECKLIST.md` — auth/role/security items only if implemented and verified.
- `../segments/api/REQUIREMENTS.md` — Stage 04 backend auth requirements.
- `../segments/api/ROUTES.md` — Stage 04 auth/session routes.
- `../segments/web/REQUIREMENTS.md` — Stage 04 frontend auth requirements.
- `../segments/web/ROUTES.md` and `../segments/web/PAGES.md` — auth routes/pages and `/dashboard` redirect hub.
- Create `BETTER_AUTH_EXPRESS_INTEGRATION.md` in the backend docs folder documenting the exact verification mechanism, config, URLs, cookies, and session lifecycle.

## 17. Expected Completion Report

Provide a report containing:

- Stage: `04 - Better Auth, Sessions and RBAC`
- Status: Completed / Blocked / Partially Completed
- Files created/modified (paths)
- Better Auth configuration summary (adapter, origins, cookies, URLs)
- Exact Better Auth-to-Express verification mechanism and doc path
- Middleware implemented and order of checks
- Registration/login/logout/session behavior summary
- RBAC and account blocking summary
- Last-active-admin protection summary
- Frontend auth provider/pages/redirect behavior summary
- Tests performed with results
- Security assumptions or ambiguities
- Confirmation that no email verification, forgot-password, payment, application workflow, or dashboard business features were implemented
