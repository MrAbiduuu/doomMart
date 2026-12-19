# AGENTS.md — DoomMart Permanent Development Instructions

These instructions are **agent-independent** and apply to any AI coding agent or human developer working on DoomMart in the future. This file is the source of permanent project rules. Individual stage prompts should reference this file instead of duplicating global guidance.

## 1. DoomMart Identity

- **Product name:** DoomMart
- **Tagline:** "The World May End. Creativity Won't."
- **Product type:** Premium digital marketplace for creative assets
- **Experience direction:** Cinematic winter-apocalypse aesthetic with premium polish
- **Core promise:** A trustworthy, visually striking marketplace where creators sell digital products and buyers purchase/download them securely

### Design Identity (Canonical)

- **Midnight Forest:** `#071C16` (primary background / deep base)
- **Deep Emerald:** `#103D2E` (surfaces, sections)
- **Antique Gold:** `#C5A35B` (primary accent, CTAs, highlights)
- **Champagne Gold:** `#E8D5A3` (soft accent, hover/glow)
- **Glacier Blue:** `#75C9E8` (secondary accent, icy effects)
- **Ice Blue:** `#C5EEFF` (subtle highlights, text accents)
- **Snow White:** `#F1F5F3` (primary text / light surfaces)
- **Dark Surface:** `#10251E` (cards/panels/elevated dark UI)

**Visual motifs:** golden snowfall, icy blue snowfall, dark emerald surfaces, cinematic lighting, premium contrast, restrained motion.

## 2. Technology Stack (Required)

### Frontend
- Next.js (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui
- Motion for React

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB Atlas

### Auth
- Better Auth
- MongoDB Adapter
- Secure session/token verification
- RBAC (Role-Based Access Control)

### Payments & Files
- Stripe Checkout
- Stripe Webhooks
- Private S3-compatible file storage for digital product delivery

### AI / Utilities
- Google Gemini API
- Recharts
- Zod
- React Hook Form
- Sonner
- Lucide React

Do not substitute core stack technologies without an explicit, documented reason.

## 3. Architecture Requirements

- Use a clear separation of concerns:
  - **Frontend:** UI, routing, client/server components, form handling, data fetching
  - **Backend:** API routes/controllers, services, data access, integrations
  - **Shared (if present):** types, schemas, constants
- Prefer modular, feature-oriented organization over large monolithic files.
- Keep business logic out of route handlers/components when possible; use services/use-cases.
- Validate all external input at boundaries (API handlers, server actions, webhooks, forms).
- Use typed contracts (TypeScript types + Zod schemas) for request/response payloads.
- Centralize configuration and environment variable access.
- Design for local development and production deployment from the start.
- Preserve a path for secure digital file delivery (private storage + authorized access checks).

## 4. Authentication and Authorization

- Use **Better Auth** as the authentication foundation with the MongoDB adapter.
- Support secure session/token verification on the backend for protected operations.
- Implement RBAC with at least these roles (unless the assignment explicitly requires different names):
  - `buyer`
  - `seller`
  - `admin`
- Enforce authorization on both:
  - **UI level** (hide/disable unauthorized actions, route guards)
  - **Server level** (mandatory checks in APIs/services; never rely on UI only)
- Protect sensitive routes and APIs by role and ownership.
- Ensure seller-only, buyer-only, and admin-only actions are explicitly guarded.
- Handle auth state safely in Next.js App Router contexts (server/client boundaries).

## 5. Security Rules

- Never trust client input. Validate and sanitize/normalize where appropriate.
- Store secrets in environment variables; never hardcode secrets.
- Do not commit `.env` files or credentials.
- Use HTTPS-only assumptions for production callbacks/URLs.
- Verify Stripe webhooks using Stripe signature verification.
- Use least-privilege access for storage, database, and API keys.
- Prevent unauthorized file downloads by verifying purchase/ownership/role before issuing access.
- Implement secure error handling:
  - No stack traces or secrets in client-facing errors
  - Log detailed errors server-side
- Protect against common web risks (XSS, CSRF where relevant, injection, broken access control).
- Apply rate limiting or abuse protections for sensitive endpoints when feasible.
- Ensure auditability for critical admin/payment actions (logs/records).

## 6. Coding Conventions

- Use TypeScript strictly (avoid `any`; prefer explicit types and narrowing).
- Follow consistent naming:
  - Components: `PascalCase`
  - Functions/variables: `camelCase`
  - Constants/env keys: `UPPER_SNAKE_CASE`
  - Files/folders: follow existing project convention; prefer kebab-case for non-component files
- Keep functions small and focused; extract reusable logic.
- Prefer composition over duplication.
- Use Zod schemas for runtime validation and infer types where useful.
- Handle loading, empty, error, and success states in UI flows.
- Use accessible UI patterns (labels, keyboard navigation, focus states, contrast).
- Keep comments purposeful (why, not what). Do not add noisy comments.
- Do not leave dead code, unused imports, or TODOs without context.

## 7. Testing Standards

- Add or update tests for every implemented behavior where tooling supports it.
- Minimum expectations by layer:
  - **Backend:** unit tests for services/utilities and integration tests for critical API flows
  - **Frontend:** component/interaction tests for key UI flows where practical
  - **End-to-end/manual:** verify role-based flows and payment/download flows
- Required test focus areas:
  - Auth/session verification
  - RBAC/permission enforcement
  - Input validation failures
  - Payment checkout/webhook handling (mocked)
  - Secure download authorization
- Run linting and type checks before considering a stage complete.
- Document tests performed in the stage completion report / project status.

## 8. Git Conventions

- Use small, logical commits with clear messages.
- Prefer conventional-style commit messages when possible:
  - `feat: ...`, `fix: ...`, `docs: ...`, `chore: ...`, `test: ...`, `refactor: ...`
- Do not commit secrets, build artifacts, or unrelated changes.
- Keep documentation updates in the same change set as the feature/stage they describe.
- If the worktree is dirty with unrelated user changes, do not revert them.

## 9. Definition of Done (Per Stage)

A stage is done only when all of the following are true:

- Stage objectives and acceptance criteria are met.
- Implementation follows this `AGENTS.md` file and the stage prompt.
- No future-stage features were implemented prematurely.
- Code is typed, linted, and validated (where applicable).
- Relevant tests/checks were run and results recorded.
- Security and RBAC requirements for the stage are enforced server-side.
- Documentation is updated:
  - `PROJECT_STATUS.md` entry for the stage
  - `REQUIREMENTS_CHECKLIST.md` items touched by the stage
  - Any stage-specific notes/assumptions
- A completion report is produced summarizing what changed, tests run, and outstanding issues.

## 10. Documentation and Ambiguity Rules

- Preserve all previously defined DoomMart requirements.
- Do not invent missing assignment requirements.
- The assignment's **six-business-collection requirement** must be preserved and explicitly flagged for verification against the original assignment when relevant.
- When ambiguity exists, document assumptions clearly and proceed with the safest, least-speculative interpretation.

## 11. UI/UX Standards (Global)

- Maintain the DoomMart premium winter-apocalypse visual identity.
- Use dark emerald surfaces with gold/ice accents and strong readability.
- Ensure responsive layouts (mobile, tablet, desktop).
- Provide clear navigation and role-appropriate dashboards.
- Use Motion for React tastefully (purposeful transitions, no excessive animation).
- Ensure forms have validation feedback and accessible error messages.
- Use Sonner for consistent toast/feedback patterns where appropriate.