# Plan 01 — Database Schema

Source: `.claude/specs/spec-01-database-schema.md`
Depends on: nothing (first buildable slice)
Stack decisions: Prisma ORM, npm, Vercel Postgres

## Context
Nothing exists yet — no Next.js project, no schema. This plan scaffolds the project and produces the Postgres schema every later spec (auth, categories, day view, summaries) reads and writes against. Getting the field types and unique constraints right here avoids painful migrations later, since `day_entries` in particular is on the hot path for every other feature.

## Goals
- Scaffold the Next.js (App Router, TypeScript) project.
- Install and configure Prisma against Vercel Postgres.
- Define every table from the spec with correct types, FKs, and unique constraints.
- Produce an initial migration that can run both locally (dev DB) and later in production (`spec-07`).

## Steps

1. **Scaffold the app**
   - `npx create-next-app@latest . --typescript --app --eslint --tailwind --src-dir --import-alias "@/*"` (Tailwind flag pre-answers the spec-00 styling decision).
   - Verify `npm run dev` boots the default page.

2. **Install Prisma**
   - `npm install -D prisma` and `npm install @prisma/client`.
   - `npx prisma init --datasource-provider postgresql` → creates `prisma/schema.prisma` and `.env`.
   - Add `.env` (local dev DB URL placeholder) to `.gitignore` if not already covered; add `.env.example` with `POSTGRES_URL=` documented (real value comes from Vercel Postgres in `spec-07`).
   - For local development, either point at a local Postgres instance or a Vercel Postgres dev branch — document whichever is chosen in `.env.example`.

3. **Define the schema in `prisma/schema.prisma`**, table by table:
   - `User`: `id` (uuid, default `uuid()`), `email` (unique), `passwordHash` (nullable text), `name` (nullable text), `createdAt` (default `now()`). Relations: `accounts`, `categories`, `dayEntries`, `dayLists`, `dayText`, `dayFood`, `monthGoals`.
   - `Account`: `userId` (FK → User), `provider`, `providerAccountId`. Note: if using the Auth.js Prisma adapter (recommended in `spec-02`), use the adapter's canonical `Account` model shape (includes `type`, `refresh_token`, `access_token`, `expires_at`, etc.) rather than the minimal 3-field version in the spec, since Auth.js's `PrismaAdapter` expects its own schema. Cross-check against `spec-02-auth.md` before finalizing — flag this deviation for the user if it changes the spec's literal field list.
   - `Category`: `id` (uuid), `userId` (FK), `key` (text), `label` (text), `color` (text), `sortOrder` (int), `archived` (boolean, default false). `@@unique([userId, key])`.
   - `CategoryDetail`: `id` (uuid), `categoryId` (FK → Category, cascade delete not needed since categories are soft-deleted), `value` (text), `sortOrder` (int), `archived` (boolean, default false).
   - `DayEntry`: `userId` (FK), `date` (Date), `slot` (text, e.g. "09:30"), `taskIndex` (int, 1–3), `activity` (text), `categoryId` (FK, nullable), `detailId` (FK, nullable). `@@unique([userId, date, slot, taskIndex])`. Composite `@@id` or a separate `id` uuid PK plus the unique constraint — prefer a surrogate `id` uuid PK for simpler upserts from the day-view autosave (`spec-04`).
   - `DayList`: `userId`, `date`, `fieldName` (text: plan/gratitude/proud/ask), `idx` (int), `value` (text). `@@unique([userId, date, fieldName, idx])`.
   - `DayText`: `userId`, `date`, `fieldName` (text: listen/progress/improve/affirmations), `value` (text). `@@unique([userId, date, fieldName])`.
   - `DayFood`: `userId`, `date`, `breakfast`/`lunch`/`dinner`/`snack1`/`snack2`/`snack3`/`water` (all nullable text). `@@unique([userId, date])`.
   - `MonthGoals`: `userId`, `month` (text, "YYYY-MM"), `idx` (int), `value` (text), `done` (boolean, default false). `@@unique([userId, month, idx])`.
   - Add `@@index([userId, date])` on `DayEntry`, `DayList`, `DayText`, `DayFood` (query pattern for every day/week/month view is "this user, this date range").

4. **Decide and document date/timezone handling** (spec's open implementation note): store `date` as a Postgres `DATE` (no time component) representing the user's local calendar date, computed client-side from the browser's local date and sent as `YYYY-MM-DD`. Document this choice in a comment at the top of `schema.prisma` so `spec-04`/`spec-05`/`spec-06` aggregation logic doesn't need to re-derive it.

5. **Generate and run the initial migration**
   - `npx prisma migrate dev --name init` against the local/dev database.
   - Run `npx prisma generate` (usually automatic via `migrate dev`) and confirm `@prisma/client` types are generated.

6. **Add a `lib/prisma.ts` singleton** (standard Next.js + Prisma pattern to avoid exhausting connections in dev hot-reload):
   ```ts
   import { PrismaClient } from '@prisma/client'
   const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }
   export const prisma = globalForPrisma.prisma ?? new PrismaClient()
   if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
   ```

## Files Touched
- `prisma/schema.prisma` (new)
- `prisma/migrations/**` (generated)
- `src/lib/prisma.ts` (new)
- `.env`, `.env.example`
- Standard `create-next-app` scaffold files

## Verification
- `npx prisma migrate dev` runs clean with no errors.
- `npx prisma studio` opens and shows all 9 tables with correct columns/constraints.
- Manually insert a `User` row and a `DayEntry` row referencing it via Prisma Studio or a scratch script; confirm the unique constraint on `(userId, date, slot, taskIndex)` rejects a duplicate insert.
- `npm run build` succeeds (confirms Prisma client generation is wired into the build).
