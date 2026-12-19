# Stage 05 Requirements — Public Marketplace (Web Segment)

> Documentation-only. No application code should be created by this document.

## Source

- Stage prompt: `../../stages/05-public-marketplace.md`
- Global rules: `../../AGENTS.md`

## Scope

Build all mandatory public pages with the established DoomMart design system and real backend APIs.

## Web Requirements (Stage 05)

### Public Layout
- [ ] Responsive navbar with logo, Home, Explore Products, Become a Seller, Login/Register, role-aware Dashboard, and Logout.
- [ ] Responsive footer with logo/description, quick links, config-driven contact info/social links, Privacy, Terms, and copyright.

### Homepage `/`
- [ ] Cinematic hero with headline, search, Explore Products CTA, digital asset previews, golden/blue snowfall.
- [ ] Search submits via URL query params to `/explore`.
- [ ] Featured Products: exactly six approved products fetched from backend limit 6.
- [ ] Trending Products sorted by meaningful popularity (`totalSales`).
- [ ] Featured Creators selected from backend data with image, name, published product count.
- [ ] Customer Reviews: at least four genuine approved reviews fetched dynamically.
- [ ] Why Choose DoomMart, Recently Added Products, How It Works, Become a Seller CTA.
- [ ] Subtle Motion viewport animations respecting reduced motion.

### Explore `/explore`
- [ ] Responsive product grid.
- [ ] URL-driven search, category, min/max price, rating, file type, sort, and pagination.
- [ ] All query params work together on direct navigation and refresh.
- [ ] Only approved products are displayed.

### Product Details `/products/[id]`
- [ ] Display all required product fields, preview images, rating, verified reviews, tags, file type/size, last updated date.
- [ ] Seller profile link.
- [ ] Buy Now and Add to Cart buttons.
- [ ] Guests can view; purchase actions require auth with safe destination preserved.
- [ ] Do not implement checkout/payment/cart persistence logic in this stage.

### Creator Profile `/creators/[id]`
- [ ] Public creator info and approved product listings only.

### Additional Pages
- [ ] `/about`, `/contact`, `/privacy`, `/terms` with complete responsive content layouts.

### UI States
- [ ] Loading skeleton, empty state, error state, retry, responsive layout on every data-driven page.

## Web Routes & Pages (Stage 05)

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Homepage |
| `/explore` | Public | Explore/search/filter/sort/paginate products |
| `/products/[id]` | Public | Product details with purchase gating |
| `/creators/[id]` | Public | Creator profile |
| `/about` | Public | About page |
| `/contact` | Public | Contact page |
| `/privacy` | Public | Privacy Policy |
| `/terms` | Public | Terms and Conditions |
| `/marketplace` | Public (legacy alias) | If retained, redirect to `/explore` |

## Explicit Non-Goals

- No fake products/ratings/reviews/static marketplace data.
- No seller product management (Stage 06).
- No cart/checkout/payments (Stage 07).
- No dashboards (Stages 08-10).
- No AI recommendations (Stage 11).
