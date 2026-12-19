# Stage 05 — Public Marketplace and Homepage

> **Documentation-only prompt for future implementation.** This file is an instruction for an AI coding agent. Do not execute it as part of this documentation task.

## 1. Stage Objective

Act as a senior Next.js frontend engineer and full-stack developer. Build all mandatory DoomMart public pages using the established design system and real backend APIs: public layout, homepage, explore/catalog, product details, creator profiles, and supporting public content pages. Connect every data-driven section to verified MongoDB-backed API responses with correct loading, empty, error, and retry states.

## 2. Why This Stage Is Necessary

- Delivers the public-facing marketplace where buyers discover digital products and creators.
- Confirms the Stage 02 design system works with real data and responsive layouts.
- Proves Stage 03 schemas and Stage 04 public/protected boundaries work in practice.
- Establishes URL-driven search, filtering, sorting, and pagination that later dashboards and AI features can reuse.
- Prevents fake marketplace data from becoming part of the product.

## 3. Dependencies

- Requires Stages 01-04.
- Follows `../AGENTS.md` as the single source of permanent rules.
- Uses Stage 02 design system components, snowfall, shells, and preview conventions.
- Uses Stage 03 API standards, schemas, and response shapes.
- Uses Stage 04 session state for role-aware navigation and purchase gating.
- Aligns with:
  - `../segments/web/REQUIREMENTS.md`
  - `../segments/web/ROUTES.md`
  - `../segments/web/PAGES.md`
  - `../segments/api/REQUIREMENTS.md`
  - `../segments/api/ROUTES.md`
- Do not implement seller product management (Stage 06), cart/checkout/payments (Stage 07), dashboards (Stages 08-10), or AI recommendations (Stage 11).

## 4. Existing Project Inspection Instructions (Before Coding)

1. Inspect the repository and confirm Stage 01-04 outputs exist, including auth provider and public layout shells.
2. Read `AGENTS.md`, `PROJECT_STATUS.md`, `REQUIREMENTS_CHECKLIST.md`, this stage file, and both segment docs.
3. Inspect existing web route folders (for example `apps/web/app/(public)/...`) and avoid duplicate dynamic segments.
4. Inspect Stage 02 components for cards, search fields, badges, ratings, skeletons, empty/error states, and snowfall.
5. Inspect Stage 03 API response conventions, product/review/user models, and public API route handlers.
6. Inspect Stage 04 auth client/session APIs for guest vs authenticated UI and role-aware navigation.
7. Verify which API fields are public-safe (no private storage identifiers, no admin-only fields).
8. Record ambiguities or missing prerequisites before implementation.

## 5. Detailed Implementation Requirements

### 5.1 Public Application Layout

Implement a responsive public application shell around all public pages.

Navbar requirements:
- DoomMart logo and brand identity.
- Home navigation.
- Explore Products link to `/explore`.
- Become a Seller link to `/seller/apply`.
- Login/Register actions for guests.
- Role-aware Dashboard navigation for authenticated users.
- Logout action for authenticated users.
- Responsive mobile navigation.

Footer requirements:
- Logo and short description.
- Quick links.
- Contact information from project configuration (do not invent fake contact details).
- Social links from project configuration (do not hardcode fake URLs).
- Privacy Policy link to `/privacy`.
- Terms and Conditions link to `/terms`.
- Copyright text.

### 5.2 Homepage `/`

Create the following sections:

#### Hero
- Cinematic winter-apocalypse artwork/background using approved assets or CSS/Canvas treatment.
- Clear marketplace headline and DoomMart tagline.
- Search field.
- Explore Products CTA.
- Digital asset preview visuals.
- Golden and blue snowfall using the Stage 02 snowfall component.
- Responsive and accessible contrast.

#### Search
- Search by product name, description, tags, creator where supported, and relevant software/asset type.
- Submit searches through URL query parameters to `/explore`.
- Preserve query state in the URL for direct navigation and refresh.

#### Featured Products
- Display exactly six dynamically fetched approved products.
- Use a backend limit of six.
- Each card must include:
  - Thumbnail
  - Name
  - Category
  - Regular price
  - Discount price if available
  - Seller/creator name
  - Average rating
  - View Details link

#### Trending Products
- Display approved products sorted by meaningful popularity, primarily `totalSales`.

#### Featured Creators
- Display selected approved sellers/creators with:
  - Profile image
  - Display name
  - Published product count
- Featured selection must come from backend data/config, not hardcoded client arrays.
- If a `featured` flag is added to seller/profile data, document it in Stage 03 schema notes; do not add a new business collection.

#### Customer Reviews
- Display at least four genuine product reviews dynamically.
- Reviews must be approved/moderated and tied to real product records.
- Do not use dummy names, hardcoded ratings, or static review text.

#### Additional Sections
Implement complete content sections for:
- Why Choose DoomMart
- Recently Added Products
- How It Works
- Become a Seller CTA

Use subtle viewport animations with Motion for React; respect `prefers-reduced-motion`.

### 5.3 Explore Products `/explore`

Implement a responsive product grid with URL-driven state.

Required controls:
- Search
- Category filter
- Minimum price
- Maximum price
- Rating filter
- File type filter
- Price ascending sort
- Price descending sort
- Recently added sort
- Best selling sort
- Backend pagination

Rules:
- All query parameters must work together, not override each other.
- Changing filters must update the URL and fetch matching records.
- Direct navigation and browser refresh must preserve filters, sort, and page.
- Only approved products are public.
- Show active filter chips/clear controls where practical.
- Validate/handle invalid query values safely.

### 5.4 Product Details `/products/[id]`

Display:
- Product name
- Category
- Short description
- Full description
- Thumbnail
- Preview images
- Price
- Discount price
- Seller profile link
- Average rating
- Verified reviews
- File type
- File size
- Tags
- Last updated date

Include:
- Buy Now button
- Add to Cart button

Rules:
- Guests can view product details publicly.
- Purchase actions must require authentication.
- Unauthenticated users clicking Buy Now/Add to Cart are redirected to login while preserving a safe intended destination.
- Do not implement Stripe checkout or persistent cart business logic in this stage; provide the UI and auth-gated handoff for Stage 07.
- Never expose private file storage identifiers in the product detail API response.

> Implementation folder note: use a single dynamic product folder. Existing `apps/web/app/(public)/products/[productId]` is acceptable for the documented public route pattern `/products/[id]`; do not create duplicate dynamic segments.

### 5.5 Creator Profile `/creators/[id]`

Display public seller/creator information and approved product listings.

Requirements:
- Creator display name and profile image.
- Public bio/store description where available.
- Approved published product count/list.
- Product cards use Stage 02 design system.
- Only approved products are visible.
- Private seller/application/admin data is never exposed.

### 5.6 Additional Public Pages

Implement complete responsive content layouts for:
- `/about`
- `/contact`
- `/privacy`
- `/terms`

Rules:
- Use real project copy/config where available.
- Do not invent legal claims or fake business details.
- `/contact` may use configured contact information or a documented contact mechanism; do not imply backend message delivery unless implemented.
- Link footer and navbar/quick links consistently.

## 6. Frontend Requirements

- Next.js App Router with TypeScript.
- Use Stage 02 design system components and theme tokens.
- Server-render or secure initial fetch patterns so direct navigation and refresh work.
- URL query parameters are the source of truth for explore search/filter/sort/pagination.
- Use local loading/empty/error states around API calls.
- Use Sonner for action feedback where appropriate.
- Use Motion for React subtly; no excessive animation.
- Fully responsive: mobile, tablet, desktop.
- Accessible forms, controls, cards, images, focus states, and color contrast.

## 7. Backend Requirements

Connect pages to actual APIs backed by MongoDB. Do not use fake production products, hardcoded ratings, dummy reviews, or static dashboard-like marketplace data.

Required public API behavior:
- Only `approved` products are returned for public endpoints.
- Product cards include public-safe fields only.
- Search, filters, sorting, and pagination are applied on the backend.
- Query params are validated via Stage 03 query validators.
- Reviews returned publicly are approved/moderated.
- Creator endpoints expose only public seller profile fields and approved products.
- Rate limiting/abuse protection should be considered for search-heavy endpoints where feasible.

Do not implement:
- Product CRUD for sellers (Stage 06)
- Cart/checkout/payment logic (Stage 07)
- Dashboards (Stages 08-10)
- AI recommendation generation (Stage 11)

## 8. Database Requirements

Use Stage 03 collections and fields only. No new business collections in Stage 05.

Relevant collections:
- `users` — public creator profile fields, role, profile image, bio, display name
- `products` — approved products, pricing, category, tags, file type, ratings, total sales, timestamps
- `reviews` — approved reviews, rating, comment, buyer display-safe info, moderation info
- `sellerapplications` — approval state used to determine approved sellers where needed (do not expose private application details)

If implementation requires fields such as `featured` or `verifiedPurchase`, document them as additions to existing collections in Stage 03 schema notes before use. Do not add a collection.

## 9. Security Requirements

- Never expose private product storage identifiers or private file URLs.
- Never expose seller application decisions/rejection reasons/admin notes publicly.
- Validate query params; reject unsafe filter operators.
- Sanitize user-generated review text before display.
- Prevent open redirects from purchase/login gating.
- Keep role-aware navigation UI-only; backend remains authoritative.
- Return safe API errors without stack traces.
- Use approved product/review status filters on the server, not only in the client.

## 10. UI/UX Requirements

- Premium, cinematic, minimal, modern, consistent, responsive, accessible.
- Product cards show clear pricing, discount, rating, and seller.
- Empty states guide users to clear filters or browse all products.
- Error states include retry where appropriate.
- Skeletons match final layout to reduce layout shift.
- Snowfall remains decorative and non-blocking.
- Images have meaningful `alt` text.

## 11. API Routes (Stage 05)

| Method | Route | Auth | Role | Purpose | Notes |
|---|---|---|---|---|---|
| GET | `/api/v1/products/featured?limit=6` | No | Public | Featured approved products | Backend limit 6 |
| GET | `/api/v1/products/trending?limit=...` | No | Public | Trending approved products | Sort by `totalSales` |
| GET | `/api/v1/products/recent?limit=...` | No | Public | Recently added approved products | Sort by creation date |
| GET | `/api/v1/products?...` | No | Public | Explore/search/filter/sort/paginate | See query params below |
| GET | `/api/v1/products/:productId` | No | Public | Product detail | Public-safe fields only |
| GET | `/api/v1/products/:productId/reviews` | No | Public | Verified/approved reviews for product | No private buyer data |
| GET | `/api/v1/reviews?limit=4` | No | Public | Homepage customer reviews | Approved/moderated only |
| GET | `/api/v1/creators/featured?limit=...` | No | Public | Featured approved sellers/creators | Public-safe profile fields |
| GET | `/api/v1/creators/:creatorId` | No | Public | Creator public profile | No private seller/application data |
| GET | `/api/v1/creators/:creatorId/products` | No | Public | Creator approved products | Supports pagination |

### Explore Query Parameters

Support all parameters together:

```text
q, category, minPrice, maxPrice, rating, fileType, sort, page, limit
```

Expected `sort` values:
- `price_asc`
- `price_desc`
- `recent`
- `best_selling`

Search fields:
- Product name
- Short/full descriptions
- Tags
- Creator display name where supported
- Relevant software/asset type via tags/file type/documented fields

## 12. Web Routes / Pages (Stage 05)

| Route | Access | Purpose | Key UI/Behavior Requirements |
|---|---|---|---|
| `/` | Public | Homepage | Hero, search, featured/trending/recent products, featured creators, reviews, content sections |
| `/explore` | Public | Product discovery | URL-driven search/filters/sort/pagination, product grid |
| `/products/[id]` | Public | Product details | Full public product info, reviews, Buy Now/Add to Cart with auth gate |
| `/creators/[id]` | Public | Creator profile | Public seller info and approved products |
| `/about` | Public | About DoomMart | Responsive content layout |
| `/contact` | Public | Contact information | Config-driven contact details/mechanism |
| `/privacy` | Public | Privacy Policy | Responsive policy layout |
| `/terms` | Public | Terms and Conditions | Responsive terms layout |
| `/marketplace` | Public (legacy alias, optional) | Old planned catalog path | If retained, redirect to `/explore`; do not maintain duplicate catalog UI |

## 13. API Integration Requirements

- Use real APIs for all dynamic homepage sections, explore, product details, reviews, and creator profiles.
- API responses follow Stage 03 standardized shape and pagination metadata.
- Session state from Stage 04 is used only for UI gating/navigation, not authorization decisions.
- Failed API calls must surface safe retryable error states.
- Cache/revalidate carefully so product approval/status changes appear as expected.

## 14. Testing Requirements

Perform and record:

- [ ] Homepage loads all dynamic sections from backend APIs.
- [ ] Featured Products shows six approved products via backend limit.
- [ ] Trending products reflect meaningful popularity (`totalSales`).
- [ ] Search submits through URL query params.
- [ ] Explore filters/sorts/pagination work together on direct navigation and refresh.
- [ ] Only approved products are visible publicly.
- [ ] Product details display all required fields and verified reviews.
- [ ] Guests can view product details.
- [ ] Guests are redirected to login for purchase actions with safe destination preserved.
- [ ] Creator profile shows only public data and approved products.
- [ ] `/about`, `/contact`, `/privacy`, `/terms` render responsively.
- [ ] Loading skeletons, empty states, error states, and retry actions work.
- [ ] Mobile/tablet/desktop checks pass.
- [ ] No private storage identifiers or admin data appear in responses/UI.
- [ ] No fake products/ratings/reviews are used.

## 15. Acceptance Criteria

1. Every public page works on direct navigation and browser refresh.
2. Search, filters, sorting, and pagination work with real MongoDB records.
3. All query parameters work together and are reflected in the URL.
4. Only approved products are public.
5. Product details are publicly accessible while purchase actions remain protected.
6. Featured products are dynamically fetched with backend limit of six.
7. Reviews are genuine, approved, and dynamic.
8. Creator profiles expose only public seller information and approved listings.
9. Public layout includes navbar/footer requirements.
10. All data-driven pages have loading, empty, error, and retry states.
11. No fake production data or hardcoded ratings/reviews are used.
12. No later-stage business logic is implemented.

## 16. Documentation Update Instructions

After implementation (future), update:

- `../PROJECT_STATUS.md` — Stage 05 status, summary, tests, issues.
- `../REQUIREMENTS_CHECKLIST.md` — marketplace/public page items only if verified.
- `../segments/web/REQUIREMENTS.md` — public marketplace requirements.
- `../segments/web/ROUTES.md` — `/explore`, `/creators/[id]`, `/privacy`, `/terms`; `/marketplace` redirect note.
- `../segments/web/PAGES.md` — public page inventory.
- `../segments/api/REQUIREMENTS.md` — public API requirements.
- `../segments/api/ROUTES.md` — public product/creator/review endpoints.
- Stage 03 schema notes if `featured` or `verifiedPurchase` fields are added to existing collections.

## 17. Expected Completion Report

Provide a report containing:

- Stage: `05 - Public Marketplace and Homepage`
- Status: Completed / Blocked / Partially Completed
- Files created/modified (paths)
- Public routes/pages implemented
- API endpoints consumed and any endpoint additions
- Query parameters supported and examples
- Data sources for featured/trending/recent/reviews/creators
- Auth gating behavior for purchase actions
- UI states and responsive/accessibility notes
- Tests performed with results
- Any schema field additions and where documented
- Outstanding issues/assumptions
- Confirmation that no fake marketplace data or later-stage business logic was implemented
