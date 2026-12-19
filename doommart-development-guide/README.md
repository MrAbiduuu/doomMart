# DoomMart Development Guide

## What DoomMart Is

**DoomMart** is a full-stack digital marketplace concept for premium creative goods in a cinematic "winter apocalypse" world. The platform is designed to let creators sell digital products (such as templates, art packs, audio, fonts, and other downloadable assets) while buyers browse, purchase, and securely download their purchases.

**Tagline:** *"The World May End. Creativity Won't."*

This repository/documentation set defines how DoomMart should be built in the future. It is a planning and implementation guide for AI coding agents and human developers.

## Purpose of This Documentation

This directory contains **documentation-only, agent-independent implementation prompts** for building DoomMart in staged increments. The goal is to:

- Preserve the product vision, requirements, and constraints in one place.
- Break implementation into clear, testable stages.
- Provide copy-paste-ready prompts that any capable coding agent can follow.
- Reduce ambiguity and prevent accidental scope drift during future development.

> **Important:** These files are instructions for future implementation. They are **not** commands to execute immediately, and this documentation task does not authorize building the application.

## Technology Stack (Planned)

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

### Authentication & Authorization
- Better Auth
- MongoDB Adapter
- Secure session/token verification
- Role-Based Access Control (RBAC)

### Payments & Delivery
- Stripe Checkout
- Stripe Webhooks
- Private S3-compatible file storage for digital downloads

### AI & Supporting Libraries
- Google Gemini API
- Recharts
- Zod
- React Hook Form
- Sonner
- Lucide React

## DoomMart Design Identity (Summary)

Use this identity consistently across all future implementation stages:

- **Midnight Forest:** `#071C16`
- **Deep Emerald:** `#103D2E`
- **Antique Gold:** `#C5A35B`
- **Champagne Gold:** `#E8D5A3`
- **Glacier Blue:** `#75C9E8`
- **Ice Blue:** `#C5EEFF`
- **Snow White:** `#F1F5F3`
- **Dark Surface:** `#10251E`

**Theme:** Premium winter-apocalypse aesthetic, golden snowfall, icy blue snowfall, dark emerald surfaces, and cinematic visuals.

## Documentation Segments

This guide is organized into two implementation segments (for future work), while keeping **one shared `AGENTS.md`** as the single source of permanent rules:

- `segments/api/` — Backend/API segment (Express + TypeScript + MongoDB + Auth + Stripe + storage + AI services)
- `segments/web/` — Frontend/Web segment (Next.js + TypeScript + Tailwind + shadcn/ui + Motion)

Both segments must follow the root `AGENTS.md`.

## How the 12 Stages Are Organized

The `stages/` directory contains one prompt per implementation stage. Each stage is designed to be:

- **Independently usable** (with clear dependency references)
- **Detailed enough** for full-stack implementation
- **Testable** with explicit acceptance criteria
- **Safe** (no premature implementation of future stages)

### Stage Overview

| # | Stage | File | Primary Outcome |
|---|-------|------|-----------------|
| 01 | Project Foundation and Repository Setup | `stages/01-project-foundation.md` | Monorepo/app structure, tooling, env conventions, base configs |
| 02 | Design System and Global UI | `stages/02-design-system.md` | Theme tokens, UI primitives, layout shell, visual language |
| 03 | Database Design and Backend Architecture | `stages/03-database-backend.md` | Data models, API structure, validation, service layers |
| 04 | Better Auth, Sessions and RBAC | `stages/04-authentication-rbac.md` | Auth flows, session verification, role guards |
| 05 | Public Marketplace and Homepage | `stages/05-public-marketplace.md` | Landing page, catalog browsing, product discovery |
| 06 | Seller Applications and Product Management | `stages/06-seller-management.md` | Seller onboarding, product CRUD, asset handling |
| 07 | Shopping Cart, Checkout and Stripe Payments | `stages/07-stripe-payment.md` | Cart, checkout, webhooks, order/payment records |
| 08 | Buyer Dashboard | `stages/08-buyer-dashboard.md` | Purchases, downloads, account views for buyers |
| 09 | Seller Dashboard and Financial Analytics | `stages/09-seller-dashboard.md` | Seller metrics, sales views, product performance |
| 10 | Admin Dashboard and Platform Management | `stages/10-admin-dashboard.md` | Moderation, approvals, platform oversight |
| 11 | Gemini AI Recommendations and Advanced Technical Challenges | `stages/11-ai-advanced-features.md` | AI recommendations and advanced feature work |
| 12 | Testing, Security Audit and Production Deployment | `stages/12-testing-deployment.md` | Hardening, QA, deployment readiness |

## How to Use These Prompts with Any Coding Agent

These prompts are written to be **agent-independent**. You can use them with OpenCode, OpenAI Codex, or other AI coding agents.

### Recommended Usage Pattern

1. **Read `AGENTS.md` first.** It contains permanent project rules that apply to every stage.
2. **Check `PROJECT_STATUS.md`.** Confirm which stage is next and what dependencies are complete.
3. **Review `REQUIREMENTS_CHECKLIST.md`.** Understand the requirement being implemented and avoid omissions.
4. **Open the relevant stage prompt** in `stages/` and provide it to your coding agent.
5. **Include context** when prompting the agent:
   - The stage file content (or a link/path to it)
   - `AGENTS.md` rules
   - Current repository state (if implementation has started)
   - Any environment constraints (OS, package manager, deployment target)
6. **Require the agent to inspect the existing project** before coding (as instructed in each stage).
7. **Implement one stage at a time.** Do not skip ahead unless the stage explicitly allows a limited prerequisite.
8. **Run tests and verification** listed in the stage before marking it complete.
9. **Update documentation** (`PROJECT_STATUS.md`, checklist, and any relevant notes) after the stage is implemented.

### Prompting Tips (Agent-Agnostic)

- Ask the agent to **summarize its understanding** of the stage before making changes.
- Ask for a **plan and file touch list** before implementation.
- Require **small, verifiable increments** and frequent checks (lint/typecheck/tests).
- Instruct the agent to **follow existing patterns** if the codebase already exists.
- If a requirement is ambiguous, require the agent to **document the assumption** and flag it for review (do not guess silently).

## Recommended Development Workflow

1. **Stage-by-stage delivery**
   - Complete Stage 01 first, then proceed in order unless a dependency requires adjustment.
2. **Inspect before changing**
   - Every stage prompt requires inspection of the current project state before implementation.
3. **Build vertically, but safely**
   - Implement the minimum backend/frontend/data pieces needed for the stage's acceptance criteria.
4. **Validate continuously**
   - Run type checks, linting, unit/integration tests, and manual flow checks as applicable.
5. **Secure by default**
   - Enforce RBAC, validation, and secret handling from the beginning.
6. **Document as you go**
   - Update `PROJECT_STATUS.md` and `REQUIREMENTS_CHECKLIST.md` after each completed stage.
7. **No premature feature work**
   - Do not implement future-stage features unless the current stage explicitly requires a stub or interface.

## Documentation Rules (For Future Maintainers)

- Keep prompts agent-independent (no tool-specific assumptions).
- Preserve all previously defined DoomMart requirements.
- Do not invent missing assignment requirements; flag ambiguities explicitly.
- Keep the six-business-collection requirement visible and marked for verification where referenced.
- Update stage prompts only when requirements are clarified or implementation learnings require correction.

## Current Status

All stages are currently **Not Started**. See `PROJECT_STATUS.md` for the tracking template.
