# Stage 04 Requirements — Authentication & RBAC (API Segment)

> Documentation-only. No application code should be created by this document.

## Source

- Stage prompt: `../../stages/04-authentication-rbac.md`
- Global rules: `../../AGENTS.md`

## Scope

Implement Better Auth with MongoDB Adapter on the backend and independently enforce authorization in Express using documented Better Auth verification capabilities and RBAC middleware.

## API Requirements (Stage 04)

### Registration & Login
- [ ] Registration accepts name, email, profile photo URL or supported upload path, and password.
- [ ] Validate required fields, valid email, password min 6 chars, uppercase, lowercase.
- [ ] New registrations receive `buyer` role server-side.
- [ ] Role, userId, ownership IDs, and privileged flags are never accepted from client registration/login input.
- [ ] Email/password login, Google social login, logout, persistent sessions, and session expiration handling work.
- [ ] Do not implement email verification or forgot-password.

### Better Auth Configuration
- [ ] Better Auth server uses MongoDB Adapter.
- [ ] Secure cookies, trusted origins, development URLs, and production URLs are configured.
- [ ] Use documented Better Auth capabilities only; no unsupported custom JWT assumptions.
- [ ] Document exact Better Auth mount path and client baseURL.
- [ ] Document Better Auth internal persistence separately from Stage 03 business collections.

### Express Verification & Middleware
- [ ] Implement documented supported mechanism for Express to verify Better Auth sessions/JWTs.
- [ ] Implement reusable middleware:
  - [ ] `verifyToken`
  - [ ] `verifyAdmin`
  - [ ] `verifySeller`
  - [ ] `verifyBuyer`
  - [ ] `verifyActiveAccount`
- [ ] Extract identity, role, and account status from verified server-side data only.
- [ ] Never trust `req.body.userId`, frontend role values, URL identity, or unverified JWT claims.
- [ ] Enforce middleware order: session verification -> active account -> role -> ownership where applicable.

### RBAC
- [ ] Exactly three roles: admin, seller, buyer.
- [ ] Protected API routes and role restrictions work.
- [ ] Resource ownership helpers exist for later stages.
- [ ] Account blocking via `accountStatus` is enforced.
- [ ] Safe role-change service logic exists with last-active-admin protection.
- [ ] Seller permissions are only granted after approved application processing; application workflow remains Stage 06.

## API Routes (Stage 04)

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| ALL | `/api/v1/auth/*` | Mixed | Public/Authenticated | Better Auth handler routes | Mount per documented Express integration |
| GET | `/api/v1/auth/session` | Yes | Any authenticated | Current session context | Server-verified |
| POST | `/api/v1/auth/sign-out` | Yes | Any authenticated | End session | Invalidates session |
| GET | `/api/v1/me` | Yes | Any authenticated | Current identity/role/status | Trusted server-side data only |

No seller/admin/product/cart/payment business endpoints in Stage 04.

## API Documentation Requirements

- [ ] Create/update `BETTER_AUTH_EXPRESS_INTEGRATION.md` in backend docs folder.
- [ ] Document exact verification mechanism, middleware chain, cookies, trusted origins, URL config, and session lifecycle.

## Security Tests Required

- Missing token/session rejected.
- Invalid token/session rejected.
- Expired session rejected.
- Buyer accessing Seller API rejected.
- Seller accessing Admin API rejected.
- Blocked account rejected.
- Modified role/userId in request body cannot escalate privileges.
- Last active admin protection verified.

## Explicit Non-Goals

- No email verification.
- No forgot-password.
- No seller application workflow.
- No payments, dashboards, products, cart, or downloads business APIs.
