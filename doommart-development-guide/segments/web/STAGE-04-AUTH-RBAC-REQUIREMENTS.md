# Stage 04 Requirements — Authentication & RBAC (Web Segment)

> Documentation-only. No application code should be created by this document.

## Source

- Stage prompt: `../../stages/04-authentication-rbac.md`
- Global rules: `../../AGENTS.md`

## Scope

Implement frontend authentication integration using Better Auth client capabilities, protected routes, role-aware navigation, and dashboard redirects. Backend authorization remains authoritative.

## Web Requirements (Stage 04)

- [ ] Auth provider/integration uses the same Better Auth baseURL documented for Express.
- [ ] Login page supports email/password and Google social login.
- [ ] Registration page collects name, email, profile photo URL/upload path, and password.
- [ ] Registration form uses validation: valid email, password min 6 chars, uppercase and lowercase.
- [ ] No role selection UI is shown.
- [ ] Login error feedback and success notifications are accessible and use Sonner where appropriate.
- [ ] Session loading states are shown while auth status resolves.
- [ ] Protected routes redirect unauthenticated users to login.
- [ ] Intended destination URLs are preserved safely (internal paths only; no open redirects).
- [ ] Authenticated users remain authenticated after refreshing private routes.
- [ ] Role-aware navigation shows only allowed routes for buyer/seller/admin.
- [ ] Dashboard redirects send users to role-appropriate dashboards without building dashboard business pages.
- [ ] Logout action ends session and redirects safely.
- [ ] Blocked accounts show a safe unauthorized/account-blocked message.
- [ ] Do not implement email verification or forgot-password UI.
- [ ] Do not implement seller/admin dashboard business screens in this stage.

## Web Routes (Stage 04)

| Route | Access | Purpose | Notes |
|---|---|---|---|
| `/sign-in` | Public (redirect if authenticated) | Login page | Email/password, Google login, safe callback URL |
| `/sign-up` | Public (redirect if authenticated) | Registration page | Required fields, no role selection |
| `/auth/callback` | Public/Auth system | Social/callback return | Loading state, safe redirect |
| `/sign-out` | Authenticated | Logout action/page | Invalidate session, redirect safely |
| `/unauthorized` | Public | Access denied | Role/blocked account messaging |
| `/dashboard` | Authenticated | Role-aware redirect hub | Redirect by verified role; no business content yet |

## Web Pages (Stage 04)

| Page | Route | Access | Key Sections / UI Elements |
|---|---|---|---|
| Login | `/sign-in` | Public | Email/password form, Google login button, validation/error/success feedback, redirect handling |
| Registration | `/sign-up` | Public | Name, email, profile photo URL/upload path, password, validation, no role selector |
| Auth Callback | `/auth/callback` | Public/Auth | Loading/processing state, safe redirect |
| Sign Out | `/sign-out` | Authenticated | Logout confirmation/action, redirect |
| Unauthorized | `/unauthorized` | Public | Access denied message, sign-in/home actions |
| Dashboard Redirect Hub | `/dashboard` | Authenticated | Session loading, role-aware redirect only |

## Explicit Non-Goals

- No email verification UI.
- No forgot-password UI.
- No marketplace/cart/checkout business pages.
- No buyer/seller/admin business dashboard pages.
- No role selection or client-controlled role assignment.
