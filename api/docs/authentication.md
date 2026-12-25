# Better Auth verification in the Express API

DoomMart's web app uses **Better Auth** (Next.js) as the source of truth for users and sessions. The Express API does **not** trust client-supplied identity headers (`x-admin-id`, `x-seller-id`, `x-buyer-id`, etc.). Instead it verifies the caller on every protected request.

## How verification works

1. The web app (server-side) resolves the signed-in Better Auth session and **mints a short-lived HS256 JWT** (`lib/service-auth.ts`) containing the verified identity: `sub` (user id), `email`, `name`, `role`. It is signed with `AUTH_JWT_SECRET` (or `BETTER_AUTH_SECRET`) and expires in 5 minutes.
2. The web app calls the Express API with `Authorization: Bearer <token>` (never with raw IDs/roles).
3. The Express middleware `src/middleware/auth.ts` verifies the request:
   - **JWT path:** verifies signature (`HS256`) and expiry with `AUTH_JWT_SECRET`/`BETTER_AUTH_SECRET`, then reads identity/role from the claims.
   - **Session-token path (fallback):** if the token is not a JWT, it is treated as a Better Auth session token and looked up in MongoDB (`session` collection, expiry checked) and the user is loaded from the `user` collection. Role and block/banned status come from the stored user record.
4. The verified identity is attached as `req.auth` (`id`, `name`, `email`, `role`). Downstream handlers use `req.auth` only.

## Reusable middleware

- `verifyToken` — requires a valid Bearer JWT/session; returns **401** when missing/invalid/expired.
- `verifyRole(...roles)` — requires an authenticated role; returns **403** when not allowed.
- `verifyAdmin` / `verifySeller` / `verifyBuyer` — convenience guards (`[verifyToken, verifyRole(...)]`).
- `verifyOwnership(getOwnerId)` — ensures the authenticated user owns the resource (admins may bypass); returns **403** on mismatch.

## Protected routes (current)

- `POST /api/v1/products` — `verifySeller` (seller identity taken from token, not headers).
- `POST /api/v1/checkout/sessions` — `verifyBuyer` (buyer identity taken from token).
- `/api/v1/admin/*` — `verifyAdmin` (replaces the old shared `x-doommart-admin-key` + header identity).

Public/read-only routes (e.g. product listing/detail, health) remain unauthenticated.

## Ownership / role rules

- Role is **never** accepted from the request body or custom headers; it is read from the verified token/session.
- Resource-mutating handlers read the actor from `req.auth`. For user-owned resources, use `verifyOwnership(req => req.params.userId)` (or the resource's owner field) so a buyer/seller cannot act on another user's data.

## Configuration

Set the same secret in both services:

```env
# web/.env
BETTER_AUTH_SECRET=<random-secret>
AUTH_JWT_SECRET=<same-random-secret>   # optional; falls back to BETTER_AUTH_SECRET

# api/.env
AUTH_JWT_SECRET=<same-random-secret>   # or BETTER_AUTH_SECRET
```

Generate a secret: `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`

## Error handling

- Missing token → `401 Authentication required. Provide a Bearer token.`
- Invalid/expired/malformed token → `401 Invalid or expired token.`
- Valid token but insufficient role / not the owner → `403`.
