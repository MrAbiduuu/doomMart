# Stage 02 Requirements — Design System (Web Segment)

> Documentation-only. No application code should be created by this document.

## Source Prompt

- Stage prompt: `../../stages/02-design-system.md`
- Global rules: `../../AGENTS.md`

## Objective

Define web requirements, routes, and pages for building the DoomMart design system (tokens, typography, reusable components, layouts, snowfall) in the existing Next.js app.

## Web Requirements (Stage 02)

### Brand & Theme
- [ ] Use DOOMMART identity and tagline: "The World May End. Creativity Won't."
- [ ] Apply Eternal Winter theme (Dark Emerald, Antique Gold, Glacier Blue).
- [ ] Centralize theme tokens (CSS variables + Tailwind tokens) using:
  - Midnight Forest `#071C16`
  - Deep Emerald `#103D2E`
  - Antique Gold `#C5A35B`
  - Champagne Gold `#E8D5A3`
  - Glacier Blue `#75C9E8`
  - Ice Blue `#C5EEFF`
  - Snow White `#F1F5F3`
  - Dark Surface `#10251E`
- [ ] Use gold for primary actions, glacier blue for secondary highlights, snow white for readable text.

### Typography
- [ ] Outfit for headings/brand identity.
- [ ] Inter for body/interface.
- [ ] Consistent responsive type scale, line heights, and weights.

### Reusable Components
- [ ] Button variants
- [ ] Input and textarea
- [ ] Select and dropdown
- [ ] Search field
- [ ] Product card
- [ ] Product price display
- [ ] Rating component
- [ ] Status badge
- [ ] Avatar
- [ ] Modal and confirmation dialog
- [ ] Tooltip
- [ ] Pagination
- [ ] Data table
- [ ] Tabs
- [ ] Breadcrumb
- [ ] Skeleton loaders
- [ ] Empty states
- [ ] Error states
- [ ] Toast notifications
- [ ] Responsive sidebar
- [ ] Page heading
- [ ] Section heading

### Snowfall Background
- [ ] Reusable performant snowfall component.
- [ ] Golden snowflakes, icy blue snow particles, subtle white snow.
- [ ] Varied size/speed, gentle horizontal movement, natural rotation, continuous animation.
- [ ] No interaction blocking.
- [ ] Reduced particle count on mobile.
- [ ] Respect `prefers-reduced-motion`.
- [ ] Avoid unnecessary React re-renders.

### Layouts (No Business Pages Yet)
- [ ] Public application shell
- [ ] Public navbar
- [ ] Public footer
- [ ] Dashboard shell
- [ ] Dashboard sidebar
- [ ] Dashboard topbar
- [ ] Responsive mobile navigation

### Quality
- [ ] Premium, cinematic, minimal, modern, consistent, responsive, accessible.
- [ ] Appropriate hover, focus, disabled, and loading states.
- [ ] No generic dashboard look, excessive glass effects, excessive gradients, or glowing-border overuse.

## Web Routes (Stage 02)

| Route | Access | Purpose | Notes |
|---|---|---|---|
| `/design-system` | Internal/dev-only (non-public product page) | Internal preview page to verify design system | Static/local placeholder content only; no backend/API dependency; no business logic |

## Web Pages (Stage 02)

| Page | Route | Access | Purpose | Key Sections / UI Elements |
|---|---|---|---|---|
| Design System Preview | `/design-system` | Internal/dev-only | Verify Stage 02 implementation | Theme tokens, typography samples, button/input/select/search states, product card, price/rating, badges/avatar, modal/dialog/tooltip, pagination/table/tabs/breadcrumb, skeleton/empty/error states, toast demos, public/dashboard layout previews, snowfall demo |

## Explicit Non-Goals (Stage 02)

- No marketplace/catalog/product business pages.
- No cart/checkout/payment flows.
- No auth integration or protected dashboard data.
- No backend/API implementation.
- No database integration.