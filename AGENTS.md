# Repository Guidelines

## Project Structure & Module Organization

This workspace contains the DoomMart development guide in `doommart-development-guide/`. It is a documentation-only planning project; the Next.js frontend and Express API described in the documents are planned, not implemented here.

- `README.md` explains the guide and staged workflow.
- `AGENTS.md` holds the project’s permanent product, architecture, security, and coding requirements.
- `stages/` contains the 12 sequential implementation prompts.
- `segments/web/` and `segments/api/` contain scope, responsibilities, and route planning for each segment.
- `PROJECT_STATUS.md` tracks progress; `REQUIREMENTS_CHECKLIST.md` tracks requirements.

Keep shared rules in the project’s existing `AGENTS.md` and segment-specific details in the relevant segment directory.

## Build, Test, and Development Commands

There is no application build or test command in this documentation-only project. Review changes with Markdown preview or your editor’s renderer. Before proposing a stage as complete, check that referenced paths and filenames exist and that its status and checklist entries agree.

## Writing Style & Naming

Use concise Markdown with descriptive headings, short actionable instructions, and fenced code blocks for commands. Preserve established names such as `stages/01-project-foundation.md` and `segments/api/ROUTES.md`. Keep stage numbers sequential and use kebab-case for new stage filenames. Do not silently invent requirements; record ambiguities for verification.

## Validation Guidelines

No automated documentation linting or test framework is configured. For documentation edits, check Markdown structure, internal links and paths, terminology consistency, and consistency with the root requirements and project status. Do not describe planned functionality as implemented.

## Commits and Pull Requests

Use small, focused commits and the existing conventional-style prefixes where practical: `docs:`, `feat:`, `fix:`, `chore:`, `test:`, or `refactor:`. Pull requests should summarize the documentation or stage changed, explain any requirement or assumption updates, link related work when available, and note manual checks performed. Screenshots are unnecessary for text-only changes unless a rendered layout is relevant.

## Security and Configuration

Never add credentials, real `.env` values, or private customer data to documentation. Keep security guidance aligned with the project rules, especially secret handling, server-side authorization, payment webhook verification, and protected digital downloads.
