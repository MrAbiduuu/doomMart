# DoomMart Web

The frontend application for **DoomMart**, a digital marketplace for discovering, buying, and selling digital products.

This is a [Next.js](https://nextjs.org) project built with the App Router.

> This README is based on the current project structure and environment configuration. Verify environment variable names, routes, and feature behavior against the source code before publishing.

## Platform Features

DoomMart supports role-based experiences for buyers, sellers, and admins:

- **Public**: browse the marketplace, explore products, view product details and creator profiles, and read about/contact/terms/privacy pages.
- **Buyer**: sign in, manage cart and checkout, view purchases and payment status, leave reviews, get AI recommendations, use DoomBot, and manage profile.
- **Seller**: apply to become a seller, manage product listings (create/edit), track orders/sales/earnings/analytics/reviews, use DoomBot, and manage seller profile.
- **Admin**: manage users, sellers, seller applications, products, orders, payments, reviews, use DoomBot, and view platform/admin profile.

The app also includes authentication-aware navigation, responsive layouts, light/dark theme support, and Stripe-powered checkout flows.

## Tech Stack

- [Next.js](https://nextjs.org/) (App Router) + React + TypeScript
- Tailwind CSS v4 + shadcn/ui (Base UI) components
- [Better Auth](https://www.better-auth.com/) for authentication (including Google sign-in)
- MongoDB (app data/auth storage)
- Stripe for checkout and payment webhooks
- Recharts for charts/analytics views
- Lucide React icons
- `next-themes` + Sonner for theming/toasts

## Getting Started

### Prerequisites

- Node.js (use a version compatible with the project's Next.js setup)
- npm, pnpm, yarn, or bun
- A running DoomMart backend API (Express server)
- MongoDB database
- Stripe account/keys (for payments)
- Google OAuth credentials (if Google sign-in is enabled)

### Installation

```bash
git clone https://github.com/MrAbiduuu/doomMart.git
cd web
npm install
```

### Environment Variables

Create a `.env` (or `.env.local`) file in the project root. Use `.env.example` as the reference:

```bash
# MongoDB
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/
MONGODB_DB_NAME=doommartdb

# Better Auth
BETTER_AUTH_SECRET=replace-with-a-long-random-string
BETTER_AUTH_URL=http://localhost:3000

# Express API (backend)
API_URL=http://localhost:5000
NEXT_PUBLIC_API_URL=http://localhost:5000
ADMIN_API_KEY=
SELLER_API_KEY=

# Stripe - https://dashboard.stripe.com/apikeys
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Optional: public origin used in Stripe redirect URLs
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Google OAuth (Better Auth social sign-in)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

Use the exact variable names referenced by your source code/configuration. Add any other required values for your environment.

**Important:**
- Replace example URLs/keys with real values for your environment.
- Never expose private secrets (Stripe secret key, webhook secret, auth secrets, DB credentials, OAuth client secret, API keys) in client-side code.
- Only expose browser-safe values through `NEXT_PUBLIC_` variables.
- Do not commit `.env` / `.env.local`.

### Run the Development Server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the app from `app/page.tsx` and other files under `app/`. The page auto-updates as you edit files.

## Available Scripts

Check `package.json` for the full list. Common scripts:

```bash
npm run dev        # Start Next.js dev server
npm run build      # Create production build
npm run start      # Start production server
npm run lint       # Run ESLint
npm run typecheck  # Run TypeScript checks
npm run test       # Run tests (node --test)
npm run format     # Format code with Prettier
```

## Backend Connection

This project uses both:

- **Next.js API routes** (under `app/api/`) for server-side actions (auth, checkout, webhooks, etc.)
- An external **DoomMart backend API** (Express) for business data/endpoints

For local development:

- Set `API_URL` / `NEXT_PUBLIC_API_URL` to your backend URL (default example: `http://localhost:5000`).
- Make sure the backend is running and reachable.
- Ensure CORS/origin settings on the backend allow the frontend origin when needed.

For production:

- Set API URLs to the deployed backend URL (not localhost).
- Configure allowed origins/trusted origins for frontend/backend domains.
- Confirm protected requests send the required session/token credentials.

To debug missing data, inspect the browser DevTools **Network** and **Console** tabs (request URL, status code, response body).

## Authentication (Better Auth)

If Google sign-in is enabled:

- Configure `BETTER_AUTH_URL` (and `NEXT_PUBLIC_APP_URL` if used) for your environment.
- Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
- Add the exact callback URL in Google Cloud Console:
  - `http://localhost:3000/api/auth/callback/google` (local)
  - `https://your-domain.example/api/auth/callback/google` (production)
- Redeploy/restart after changing environment variables.

The callback URL depends on where the auth handler is hosted. Confirm it from the actual auth configuration.

## Payments (Stripe)

Stripe is used for checkout/payment flows.

- Set `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, and `STRIPE_WEBHOOK_SECRET`.
- For local webhook testing, use the Stripe CLI (for example `stripe listen --print-secret`) and point webhooks to the app's webhook endpoint.
- Verify redirect URLs (`NEXT_PUBLIC_APP_URL` / request origin) for success/cancel/failure flows.

## Project Structure (Overview)

Actual folders may evolve, but the main structure is:

```text
app/                 # App Router pages, layouts, and API routes
components/          # Reusable UI and feature components
hooks/               # Custom React hooks
lib/                 # Auth, DB, API, utilities, server/client helpers
public/              # Static assets
```

Notable app areas include `marketplace`, `products`, `cart`, `payments`, `dashboard` (buyer/seller/admin), `ai/recommendations`, and auth pages.

## Data Model (MongoDB)

Business collections used by the project include:

| Collection | Purpose |
| --- | --- |
| `users` | Accounts, roles, moderation state, and buyer cart data |
| `products` | Marketplace listings with seller reference and private file metadata |
| `reviews` | Product ratings and comments |
| `payments` | Stripe checkout/payment records |
| `orders` | Orders created from verified payments |
| `sellerapplications` | Buyer requests to become sellers |

Supporting/infrastructure collections may include Better Auth collections (`session`, `account`, `verification`), `privateProductFiles` (GridFS/private downloads), and `auditLogs`.

## Deployment

The frontend can be deployed on [Vercel](https://vercel.com/) (or another Node.js-compatible platform):

1. Import the repository.
2. Set the correct project root directory.
3. Add all required production environment variables.
4. Deploy and verify backend API, auth callback URLs, and Stripe webhook configuration.

Check the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Troubleshooting

| Problem | What to check |
| --- | --- |
| API data is missing | `API_URL` / `NEXT_PUBLIC_API_URL`, backend health, endpoint path, Network response |
| 404 from API | Route path and API base URL |
| 401 from API/auth | Session/token handling, auth config, cookies/origins |
| 403 from API | Role permissions and resource ownership |
| CORS error | Backend allowed origins and credentials configuration |
| Google sign-in fails | OAuth client settings, exact callback URL, allowed origins, env vars |
| Stripe checkout/webhook fails | Stripe keys, webhook secret, redirect URL, webhook endpoint |
| Changes do not appear | Redeploy/restart and confirm the correct branch/environment |

## Security

- Keep secrets out of Git and client-side code.
- Enforce permissions/ownership checks on the server (backend/API), not only in the UI.
- Never trust browser-supplied user IDs for private data access.
- Never log access tokens or sensitive user/payment data.

## Learn More

To learn more about Next.js:

- [Next.js Documentation](https://nextjs.org/docs)
- [Learn Next.js](https://nextjs.org/learn)
- [Next.js GitHub Repository](https://github.com/vercel/next.js)
