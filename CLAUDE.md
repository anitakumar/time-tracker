# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository State

This repository currently contains **only specs — no application code has been written yet**. There is no `package.json`, no framework scaffolding, and therefore no build/lint/test commands to run. Once the Next.js project described below is scaffolded, this file should be updated with the actual commands (`npm run dev`, `npm run build`, `npm run lint`, test runner, etc.) and any single-test invocation syntax.

The specs live in `.claude/specs/spec-00-overview.md` through `spec-07-deployment.md` (mirrored at the repo root as `spec-*.md`). Read `spec-00-overview.md` first — it defines the tech stack and the required build order for everything else.

**Implementation plans** for each spec live in `.claude/plans/plan-01-database-schema.md` through `plan-07-deployment.md` — one plan per spec (01–07; `spec-00` is the index and has no corresponding plan). Each plan locks in the stack decisions still open in the specs (Prisma as the ORM, Tailwind for styling, npm as the package manager) and lists concrete steps, files touched, and a verification checklist. **Start implementation from the plans, not by re-deriving an approach from the specs directly** — they already resolve ambiguities the specs leave open (see below).

## What This Project Is

A rebuild of a single-file HTML/localStorage "Daily Time Tracker" artifact into a deployed, multi-user Next.js app: a daily planner + time tracker that logs activities in 30-minute blocks (06:00–24:00), tags them by user-defined category and per-category sub-list, and rolls them up into weekly/monthly summaries. It also carries daily journaling fields (goals, gratitude, food plan, affirmations, etc.).

Stack (per `spec-00-overview.md`, with ORM/styling/package-manager choices locked in by the plans in `.claude/plans/`):
- Next.js (App Router) + React + TypeScript
- Tailwind for styling
- Chart.js / `react-chartjs-2` for the summary bar charts
- Vercel Postgres via **Prisma** — **no client-side storage of app data**; Postgres is the single source of truth (no localStorage, no offline cache)
- Auth.js (NextAuth v5) with Google OAuth, GitHub OAuth, and email/password (credentials + hashed passwords), Prisma adapter, JWT sessions
- npm as the package manager
- Hosting on Vercel

## Required Build Order

The specs are meant to be implemented strictly in this sequence — each one declares a hard dependency on the previous, not just a suggested ordering:

1. `spec-01-database-schema.md` / `plan-01-database-schema.md` — Postgres schema (`users`, `accounts`, `categories`, `category_details`, `day_entries`, `day_lists`, `day_text`, `day_food`, `month_goals`)
2. `spec-02-auth.md` / `plan-02-auth.md` — Auth.js setup, sessions, per-user data isolation, new-user onboarding hook
3. `spec-03-categories-and-sublists.md` / `plan-03-categories-and-sublists.md` — user-managed categories + sub-lists, seeded on signup
4. `spec-04-day-view.md` / `plan-04-day-view.md` — the main daily sheet (time grid + journaling fields)
5. `spec-05-weekly-summary.md` / `plan-05-weekly-summary.md` — 7-day rollup view
6. `spec-06-monthly-summary.md` / `plan-06-monthly-summary.md` — monthly rollup view
7. `spec-07-deployment.md` / `plan-07-deployment.md` — Vercel Postgres + OAuth app setup + deploy

Don't jump ahead: the day view (04) can't be built without categories (03) existing, categories can't be seeded without auth (02), and auth can't scope anything without the schema (01). The two summary views (05, 06) both just read `day_entries` written by the day view.

## Architecture Notes That Span Multiple Specs

- **Every table except `users`/`accounts` is scoped by `user_id`**, and every query must filter `WHERE user_id = :current_user` server-side — never trust a client-supplied `user_id`. This is stated once in `spec-01-database-schema.md` but applies everywhere.
- **Split time slots**: each 30-minute slot supports up to 3 concurrent tasks (`day_entries.task_index` 1–3); when multiple tasks share a slot, the 0.5h is divided evenly across however many have a category set. Any hours aggregation (day summary, weekly, monthly) must sum these fractional shares per category and never double-count a slot. This logic is defined in `spec-04-day-view.md` and reused by `spec-05` and `spec-06`.
- **Archived categories**: categories are soft-deleted (`archived` boolean), never hard-deleted, so historical `day_entries` referencing them keep rendering with their original label/color, just visually flagged and excluded from active dropdowns going forward (`spec-03-categories-and-sublists.md`).
- **Month-scoped vs day-scoped data**: `month_goals` is keyed by `(user_id, month)` and shared across every day in that month, seeding sticky defaults from the previous month. Everything else in `day_lists`/`day_text`/`day_food`/`day_entries` is keyed by `(user_id, date, ...)`. "Clear day" only wipes the current date's grid + journaling fields, never the month-scoped goals (`spec-04-day-view.md`).
- **Category → detail coupling**: a `day_entries.detail_id` is only valid when it belongs to the sub-list of that row's `category_id`; changing/clearing the category must clear the detail value (`spec-04-day-view.md`).
- **Default seed data**: new signups get ~38 default categories and two seeded sub-lists ("Skills Training" with ~24 skill tags, "Vision" with Health/Housing/Work), carried over from the original artifact's hardcoded `CATEGORIES` array (`spec-02-auth.md`, `spec-03-categories-and-sublists.md`). The exact list isn't in the specs — `plan-03-categories-and-sublists.md` flags this and needs the original artifact source (or a reviewed placeholder) before seeding real data.
- **Training-category resolution**: the specs flag that the original artifact's "skills-training" summary table was hardcoded to one category, which no longer works now that categories are user-defined. `plan-05-weekly-summary.md` resolves this with an `isTrainingCategory` boolean flag on `Category` (toggled in the category manager UI), consumed by both `plan-05` and `plan-06`. This is a schema addition on top of `plan-01` — confirm before implementing `plan-01` so it's built in from the start rather than retrofitted.
- **Auth.js `Account` model deviation**: `spec-01`'s minimal 3-field `accounts` table doesn't match what Auth.js's `PrismaAdapter` expects (it needs `type`, `refresh_token`, `access_token`, `expires_at`, etc.). `plan-01` and `plan-02` both flag this — use the adapter's canonical shape, not the spec's literal field list.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
