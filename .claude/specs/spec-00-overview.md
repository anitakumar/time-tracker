# 00 — Overview

Rebuild of the "Daily Time Tracker" artifact (single-file HTML, localStorage) as a deployed, multi-user Next.js app on Vercel.

## Purpose

A personal daily planner \+ time tracker. Log activities in 30-minute blocks (06:00–24:00), tag them by category and a per-category sub-list, and review time spent via weekly/monthly rollups. Also holds daily journaling fields (goals, gratitude, food plan, affirmations, etc.).

## Tech Stack

- Frontend: Next.js (App Router) \+ React \+ TypeScript  
- Styling: Tailwind (port existing custom CSS to utility classes) or keep CSS modules  
- Charts: Chart.js (already used in the artifact) via `react-chartjs-2` or kept as-is  
- Persistence: Vercel Postgres via a lightweight ORM (Prisma or Drizzle) — replaces `localStorage` entirely (no client-side storage of app data)  
- Auth: Auth.js (NextAuth) with Google and GitHub OAuth providers, plus email/password (credentials \+ hashed passwords)  
- Hosting: Vercel

## Build Order

These specs are meant to be implemented in this sequence, each building on the last:

1. `spec-01-database-schema.md` — Postgres schema (users, categories, entries, etc.)  
2. `spec-02-auth.md` — sign up / log in / sessions / data isolation  
3. `spec-03-categories-and-sublists.md` — user-managed categories \+ sub-lists, seeded on signup  
4. `spec-04-day-view.md` — the main daily sheet (time grid \+ journaling fields)  
5. `spec-05-weekly-summary.md` — 7-day rollup view  
6. `spec-06-monthly-summary.md` — monthly rollup view  
7. `spec-07-deployment.md` — Vercel Postgres \+ OAuth app setup \+ deploy

## Out of Scope (v1)

- Sharing data between users, teams/organizations, or admin roles  
- Sharing custom categories/sub-lists between users (each user's config is private, no shared templates)  
- Data export (CSV/PDF) — can be a fast-follow  
- Notifications/reminders  
- Offline support / client-side caching (localStorage) — Postgres is the single source of truth

## Open Question

- Any limit on number of categories or sub-items per user, or fully open-ended?

