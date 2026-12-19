# Stage 02 — Design System and Global UI

> **Documentation-only prompt for future implementation.** This file is an instruction for an AI coding agent. Do not execute it as part of this documentation task.

## 1. Stage Objective

Build the complete DoomMart visual design system in the existing Next.js web application using Tailwind CSS, shadcn/ui, and Motion for React. Deliver reusable theme tokens, core UI components, layout shells, and a reusable snowfall background, then verify everything on a small internal design preview page.

## 2. Why This Stage Is Necessary

- Establishes the DoomMart brand identity before feature pages are built.
- Prevents inconsistent styling and one-off UI decisions in later stages.
- Creates reusable primitives required by marketplace, auth, checkout, and dashboards.
- Ensures accessibility, responsiveness, and motion performance are baked in early.

## 3. Dependencies

- **Requires Stage 01** (Project Foundation and Repository Setup) to be completed.
- Must follow `../AGENTS.md` (single source of permanent rules).
- Must align with:
  - `../segments/web/REQUIREMENTS.md`
  - `../segments/web/ROUTES.md`
  - `../segments/web/PAGES.md`
- Do not implement backend/API features in this stage.

## 4. Existing Project Inspection Instructions (Before Coding)

1. Inspect the repository structure and confirm Stage 01 outputs exist (Next.js app, Tailwind, TypeScript, shadcn/ui setup).
2. Read `AGENTS.md`, `PROJECT_STATUS.md`, `REQUIREMENTS_CHECKLIST.md`, and this stage file.
3. Identify existing theme/config files (`globals.css`, Tailwind config, shadcn config, layout files, UI component folders).
4. Confirm available dependencies (Motion for React, Lucide React, Sonner, fonts). Do not add unrelated packages.
5. Check for existing components to avoid duplication; extend/refactor only when consistent with Stage 01 patterns.
6. Record any ambiguity or missing prerequisite in the completion report (do not guess silently).

## 5. Implementation Requirements

### 5.1 Brand Identity

- **Name:** DOOMMART
- **Theme:** Eternal Winter — Dark Emerald, Antique Gold, and Glacier Blue
- **Tagline:** "The World May End. Creativity Won't."

### 5.2 Color System (Centralized Tokens)

Define reusable CSS variables and Tailwind theme tokens. Use these canonical values:

| Token | Hex | Usage |
|---|---|---|
| Midnight Forest | `#071C16` | Primary background / deep base |
| Deep Emerald | `#103D2E` | Surfaces / sections |
| Antique Gold | `#C5A35B` | Primary actions, key highlights |
| Champagne Gold | `#E8D5A3` | Soft accent, hover/glow (subtle) |
| Glacier Blue | `#75C9E8` | Secondary highlights |
| Ice Blue | `#C5EEFF` | Subtle highlights/text accents |
| Snow White | `#F1F5F3` | Readable text / light UI |
| Dark Surface | `#10251E` | Cards/panels/elevated dark UI |

Rules:
- Gold for primary actions.
- Glacier blue for secondary highlights.
- Snow white for readable text.
- Keep tokens centrally managed (no scattered hardcoded hex values in components except token definitions).

### 5.3 Typography

- **Outfit:** headings and brand identity.
- **Inter:** body text and interface elements.
- Establish consistent font sizes, line heights, weights, and responsive typography scales.
- Ensure readable contrast on dark surfaces.

### 5.4 Global Components (Reusable)

Build reusable components (using/ extending shadcn/ui where appropriate):

1. Button variants (primary/gold, secondary/blue, ghost, destructive, link; loading/disabled states)
2. Input and textarea
3. Select and dropdown
4. Search field
5. Product card
6. Product price display
7. Rating component
8. Status badge
9. Avatar
10. Modal and confirmation dialog
11. Tooltip
12. Pagination
13. Data table
14. Tabs
15. Breadcrumb
16. Skeleton loaders
17. Empty states
18. Error states
19. Toast notifications (Sonner-based pattern)
20. Responsive sidebar
21. Page heading
22. Section heading

Component rules:
- Reusable props and variants; avoid page-specific hardcoding.
- Include appropriate hover, focus, active, disabled, and loading states.
- Accessible labels/roles/keyboard behavior where applicable.

### 5.5 Snowfall Background Component

Create a reusable, performant snowfall component.

Requirements:
- Golden snowflakes.
- Icy blue snow particles.
- Subtle white snow.
- Different particle sizes and speeds.
- Gentle horizontal movement.
- Natural rotation.
- Continuous animation.
- No interaction blocking.
- Reduced particle count on mobile.
- Respect `prefers-reduced-motion`.
- Avoid unnecessary React re-renders.

Implementation guidance:
- Use Canvas or Motion based on performance considerations (document the choice).
- Isolate animation state to avoid rerendering the whole page.
- Ensure it works as a decorative background layer (`pointer-events: none`, proper z-index).

### 5.6 Layout Components

Build:
- Public application shell
- Public navbar
- Public footer
- Dashboard shell
- Dashboard sidebar
- Dashboard topbar
- Responsive mobile navigation

Rules:
- Do not build individual business pages yet (marketplace/catalog/product/cart/dashboard business screens are future stages).
- Layouts should accept placeholders/content slots for future pages.
- Navigation links may point to planned routes but must not require backend data.

## 6. Frontend Requirements

- Next.js App Router + TypeScript.
- Tailwind CSS tokens/utilities aligned with the DoomMart palette.
- shadcn/ui used as the base component system where practical.
- Motion for React used tastefully for transitions/micro-interactions.
- Lucide React for icons.
- Sonner for toast notifications.
- Responsive behavior for mobile, tablet, and desktop.
- Accessible contrast and keyboard/focus states.

## 7. Backend Requirements

- None for this stage.
- Do not create or modify backend APIs.
- Do not add mock business logic that implies completed backend features.

## 8. Database Requirements

- None for this stage.

## 9. Security Requirements

- No secrets or credentials in code.
- Do not embed private keys/tokens.
- Keep preview/internal routes free of sensitive data.
- Ensure UI components do not introduce unsafe HTML injection patterns.

## 10. UI/UX Requirements

- Premium, cinematic, minimal, modern, consistent, responsive, accessible.
- Avoid generic dashboard designs, excessive glass effects, excessive gradients, and overuse of glowing borders.
- Maintain strong readability on dark emerald surfaces.
- Use snowfall as atmosphere, not distraction.
- Provide visible focus indicators and sensible motion.

## 11. Routes / Pages for This Stage (Web)

Add/confirm these **web routes/pages** for design-system verification only (no business logic):

| Route | Purpose | Access | Notes |
|---|---|---|---|
| `/design-system` | Internal design preview page | Development/internal use (non-public product page) | Show tokens, typography, components, states, layout previews, snowfall demo |

If route naming differs due to Stage 01 conventions, document the actual path in the completion report and update `../segments/web/ROUTES.md` and `../segments/web/PAGES.md`.

## 12. API Integration Requirements

- None. This stage must not depend on live API integration.
- Use static/local placeholder content only for component previews.

## 13. Testing Requirements

Perform and record:

- [ ] Type check passes (project command from Stage 01).
- [ ] Lint passes (project command from Stage 01).
- [ ] Design preview page renders without console errors.
- [ ] Responsive checks (mobile/tablet/desktop) for preview and layouts.
- [ ] Keyboard navigation/focus visibility check for interactive components.
- [ ] `prefers-reduced-motion` behavior check for snowfall/animations.
- [ ] Visual contrast spot-check for text/buttons/badges on dark surfaces.
- [ ] Snowfall performance smoke check (no obvious jank/interaction blocking).

## 14. Acceptance Criteria

1. All components are reusable.
2. Theme colors are centrally managed.
3. Snowfall performs smoothly.
4. Components work on mobile and desktop.
5. Typography is consistent.
6. Dark theme contrast is accessible.
7. Components have appropriate hover, focus, disabled, and loading states.
8. Internal design preview page exists and demonstrates the system.
9. No backend/database/business-feature implementation was added.

## 15. Documentation Update Instructions

After implementation (future), update:

- `../PROJECT_STATUS.md` (Stage 02 status, summary, tests, issues)
- `../REQUIREMENTS_CHECKLIST.md` (mark design-system related items only if actually completed)
- `../segments/web/ROUTES.md` (add `/design-system` if used)
- `../segments/web/PAGES.md` (add design preview page entry if used)
- This stage file only if clarifications are needed

## 16. Expected Completion Report

Provide a report containing:

- Stage: `02 - Design System and Global UI`
- Status: Completed / Blocked / Partially Completed
- Files created/modified (paths)
- Design tokens and typography implementation summary
- Component list implemented (and any deferred items with reason)
- Snowfall approach chosen (Canvas or Motion) and performance notes
- Routes/pages added for preview
- Tests/checks run with results
- Accessibility/responsive notes
- Outstanding issues, risks, or assumptions
- Confirmation that no backend/database/future business features were implemented
