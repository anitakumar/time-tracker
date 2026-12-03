# Plan 04 — Day View ("Today's Sheet")

Source: `.claude/specs/spec-04-day-view.md`
Depends on: `plan-01-database-schema.md`, `plan-02-auth.md`, `plan-03-categories-and-sublists.md`
Stack decisions: Prisma, Tailwind, Chart.js not yet needed here (summary bar chart is simple; full charting starts in `plan-05`), npm

## Context
This is the core screen and the largest slice of work. It's also where the split-slot fractional-hours math is defined — `plan-05` and `plan-06` both reuse this logic verbatim, so it should be written once as a shared utility, not inlined in a component.

## Goals
- Date navigation (prev/next/picker/today) with copy-previous-day, clear-day, and copy-summary-to-clipboard actions.
- All journaling sections (Goals of the Month, Plan, Food, Gratitude/Proud, Asking, Listen, Progress/Improve, Affirmations).
- 36-slot time grid (06:00–23:30), up to 3 tasks per slot, category+detail dropdowns, fractional-hour splitting.
- Debounced autosave on every field, no explicit save button.
- Day summary panel (total hours, time-by-category breakdown).

## Steps

1. **Route and data loading**: `src/app/day/[date]/page.tsx` (or `src/app/page.tsx` redirecting to `/day/[today]`) — server component that loads the session user, then all of that date's data in parallel: `DayEntry[]`, `DayList[]`, `DayText[]`, `DayFood`, `MonthGoals[]` for the entry's month, plus the user's active `Category[]`+`CategoryDetail[]` (from `plan-03`). Pass down as initial props to a client component that owns local editable state.

2. **Shared split-slot hours utility** (`src/lib/hours.ts`) — build this before the grid UI since both the day summary panel and `plan-05`/`plan-06` depend on it:
   ```ts
   // Given all DayEntry rows for a slot, return { categoryId: fractionalHours }
   // Rule: 0.5h divided evenly across however many of the up-to-3 tasks in
   // that slot have a categoryId set; tasks without a category contribute 0.
   ```
   Write this as a pure function operating on entry arrays so it's trivially unit-testable and reusable for weekly/monthly aggregation (`plan-05`, `plan-06`) without re-deriving the rule.

3. **Time grid component** (`src/components/day/time-grid.tsx`):
   - Render 36 fixed slots (static list, not from DB — generate `["06:00", "06:30", ..., "23:30"]` as a constant).
   - Each slot renders 1–3 task rows (start with 1 visible, "+ split" control adds up to 2 more, matching `task_index` 2/3).
   - Per task row: activity text input, category `<select>` (active categories only, via `plan-03`'s data), detail `<select>` (filtered to the chosen category's active `CategoryDetail`s, disabled/cleared if none or no category selected).
   - Category change clears the row's `detailId` (spec requirement) — enforce in the change handler, not just via UI disabling.
   - Archived categories on historical entries: render via `plan-03`'s shared lookup helper so the label/color still resolves even though the category isn't in the active dropdown list; visually flag (muted style/badge) and don't allow selecting it going forward.

4. **Autosave**:
   - Debounce writes 500ms after the last keystroke per field, or on blur for text inputs; dropdown changes (category/detail) save immediately since there's no "typing" to debounce.
   - `PUT /api/day-entries` — upsert-style endpoint accepting `{ date, slot, taskIndex, activity, categoryId, detailId }`, using Prisma's `upsert` against the `(userId, date, slot, taskIndex)` unique constraint from `plan-01`. Server always injects `userId` from the session, ignoring any client-supplied value.
   - Similar upsert endpoints for `day_lists` (`PUT /api/day-lists`), `day_text` (`PUT /api/day-text`), `day_food` (`PUT /api/day-food`), keyed per their respective unique constraints.
   - Client-side: a small `useDebouncedSave` hook wrapping `fetch` calls, with optimistic local state updates so typing feels instant regardless of network latency.

5. **Journaling sections** (`src/components/day/*`):
   - **Goals of the Month**: reads/writes `MonthGoals` keyed by `(userId, month)` — note this is shared across every day in the month, so edits here must NOT go through the date-scoped save path; use a separate `PUT /api/month-goals` endpoint. On month rollover with no existing rows for the new month, seed from the previous month's values (sticky default) — implement as: if `GET` finds zero rows for the current month, copy the most recent prior month's rows (server-side, on first read/write of a new month) rather than requiring a cron job.
   - **Plan for the day**: numbered list (1–10), `day_lists` with `fieldName='plan'`.
   - **Gratitude** and **Proud**: two `day_lists` fields (`gratitude`, `proud`) rendered side-by-side.
   - **Asking**: `day_lists` field `ask`.
   - **Listen**, **Progress**, **Improve**, **Affirmations**: `day_text` fields, `progress`/`improve` rendered side-by-side.
   - **Food plan**: single `day_food` row, 7 text inputs.

6. **Date navigation & day-level actions** (`src/components/day/day-header.tsx`):
   - Prev/next buttons and a native date picker (or a small calendar popover) navigate to `/day/[date]`.
   - "Today" button jumps to the current local date.
   - **Copy previous day**: `POST /api/day-entries/copy` — copies only the previous date's `DayEntry` rows (grid) into the current date; explicitly excludes journaling fields per spec.
   - **Clear day**: `DELETE /api/day/[date]` — deletes current date's `DayEntry`, `DayList`, `DayText`, `DayFood` rows only; must NOT touch `MonthGoals` (month-scoped, spec explicit).
   - **Copy summary to clipboard**: client-side — format the day's stats/category breakdown as plain text and use `navigator.clipboard.writeText`.

7. **Summary panel** (`src/components/day/day-summary.tsx`):
   - Total hours logged = sum of all fractional category hours from step 2's utility.
   - Time-by-category bar breakdown: simple horizontal bars (no need for Chart.js here — a lightweight CSS/flex bar chart is enough per spec's "bar breakdown" wording; full Chart.js usage starts in `plan-05`). If the user prefers Chart.js here too for visual consistency with the weekly/monthly views, that's a reasonable substitution — flag as a judgment call, not a spec requirement.

## Files Touched
- `src/app/day/[date]/page.tsx` (new)
- `src/lib/hours.ts` (new, shared with `plan-05`/`plan-06`)
- `src/components/day/*` (new: time-grid, day-header, day-summary, goals-of-month, plan-list, food-plan, gratitude-proud, asking, listen-progress-improve, affirmations)
- `src/hooks/use-debounced-save.ts` (new)
- `src/app/api/day-entries/route.ts`, `.../copy/route.ts`
- `src/app/api/day-lists/route.ts`, `src/app/api/day-text/route.ts`, `src/app/api/day-food/route.ts`, `src/app/api/month-goals/route.ts`
- `src/app/api/day/[date]/route.ts` (clear-day)

## Verification
- Load `/day/[today]`, fill in several grid slots across all 3 task rows in one slot with different categories, confirm autosave persists after a refresh.
- Split a slot 2 ways and 3 ways; confirm the summary panel's per-category hours reflect the even split (e.g. 0.25h/0.25h for a 2-way split) and that switching a task's category to empty removes its share without breaking the others'.
- Copy previous day → grid populates, journaling fields untouched.
- Clear day → grid and journaling fields wiped, `MonthGoals` for that month unaffected.
- Navigate into a new calendar month with no `MonthGoals` rows yet → confirm it seeds from the prior month's values on first load.
- As two different logged-in users, confirm neither can read or write the other's day data (repeat the isolation check from `plan-02`/`plan-03` against these new endpoints).
