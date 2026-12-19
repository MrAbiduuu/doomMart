# Stage 03 Requirements — Database & Backend Architecture (Web Segment)

> Documentation-only. No application code should be created by this document.

## Source

- Stage prompt: `../../stages/03-database-backend.md`
- Global rules: `../../AGENTS.md`

## Scope

Stage 03 is a backend architecture and database design stage. The web segment has no new implementation work in this stage.

## Web Requirements (Stage 03)

- [ ] Preserve Stage 02 design system and existing Next.js UI.
- [ ] Do not build business pages (marketplace, product, cart, dashboards) in this stage.
- [ ] Do not add web routes that depend on Stage 03 business APIs.
- [ ] If a documentation/preview surface is added, keep it internal and non-sensitive.
- [ ] Consume API contract conventions documented in Stage 03 in later stages only.

## Web Routes (Stage 03)

| Route | Access | Purpose | Notes |
|---|---|---|---|
| None new | - | - | No frontend routes required for this backend architecture stage |

## Web Pages (Stage 03)

| Page | Route | Access | Purpose | Key Sections / UI Elements |
|---|---|---|---|---|
| None | - | - | No new page in Stage 03 | Preserve existing Stage 02 design preview only |

## Related Backend Requirements (For Awareness Only)

- Six-business-collection constraint must be verified before Stage 03 is finalized.
- Better Auth internal persistence is documented separately.
- API response/error conventions are defined here and consumed by web in later stages.

## Explicit Non-Goals (Stage 03)

- No web business pages.
- No auth UI integration.
- No payment/checkout UI.
- No dashboard screens.
