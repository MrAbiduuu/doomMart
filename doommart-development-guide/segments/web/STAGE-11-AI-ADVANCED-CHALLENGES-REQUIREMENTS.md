# Stage 11 Requirements — Gemini AI & Advanced Challenges (Web Segment)

> Documentation-only. No application code should be created by this document.

## Source

- Stage prompt: `../../stages/11-ai-advanced-challenges.md`
- Global rules: `../../AGENTS.md`

## Scope

Build the premium AI recommendation interface and verify advanced UI behaviors (URL-driven search/filter/pagination) using real backend data.

## Web Requirements (Stage 11)

### AI Interface
- [ ] Canonical route `/ai/recommendations` with query input and suggested example prompts.
- [ ] Loading animation, recommendation cards with real product data, product detail links.
- [ ] Empty state, API error feedback, and retry option.
- [ ] DoomMart winter design system; subtle Motion with reduced-motion support.
- [ ] Recommendations clearly labeled as AI suggestions.
- [ ] Inline AI sections on `/explore` and `/products/[id]` are non-blocking with graceful fallback.

### Verified Advanced UI Behaviors
- [ ] Explore search/filter/sort/pagination state in URL and working together (Stage 05).
- [ ] Pagination visible and functional on at least two pages (Explore, Admin Products, Seller Products, Buyer Purchases).
- [ ] No fabricated AI product names, prices, sellers, or IDs displayed.

### Security/UX
- [ ] No Gemini key or secret in client bundles.
- [ ] Accessible form labels, focus states, responsive layout.
- [ ] Sonner feedback where appropriate.

## Web Routes & Pages (Stage 11)

| Route | Access | Purpose |
|---|---|---|
| `/ai/recommendations` | Public or authenticated (documented) | Dedicated AI recommendation interface |
| `/explore` (AI section) | Public | Inline AI suggestions |
| `/products/[id]` (AI section) | Public | Related AI suggestions |

## Explicit Non-Goals

- No Stage 12 deployment/testing work.
- No optional features unless documented and compliant with six-collection constraint.
- No fake or hardcoded AI recommendations.
