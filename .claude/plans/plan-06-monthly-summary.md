# Plan 06 — Monthly Summary

Source: `.claude/specs/spec-06-monthly-summary.md`
Depends on: `plan-01-database-schema.md`, `plan-02-auth.md`, `plan-03-categories-and-sublists.md`, `plan-04-day-view.md`, `plan-05-weekly-summary.md` (reuses the `isTrainingCategory` resolution and shared chart/table components)
Stack decisions: `react-chartjs-2` + `chart.js`, npm

## Context
Same data source and aggregation approach as `plan-05`, just grouped by ISO week within a selected calendar month instead of a fixed trailing-7-day window. Should reuse as much of `plan-05`'s work as possible rather than re-deriving it.

## Goals
- Month navigation (prev/next month, month picker, "This month" jump).
- Stats summary for the selected month.
- Bar chart: hours by category, broken down by week within the month.
- Table: week-by-week totals for the selected month.
- Table: training-category sub-list hours for the month (same `isTrainingCategory` mechanism as `plan-05`).

## Steps

1. **Route**: `src/app/summary/monthly/[month]/page.tsx` (`month` param as `YYYY-MM`), or `src/app/summary/monthly/page.tsx` with a `?month=` query param — prefer the path-param version for shareable/bookmarkable URLs, consistent with `plan-04`'s `/day/[date]` pattern.

2. **Data fetching** (server component, direct Prisma query as in `plan-05`):
   - Query `DayEntry` for all dates within the selected calendar month, scoped to `session.user.id`, `include: { category: true, detail: true }`.
   - Run through `src/lib/hours.ts` per entry, then group by ISO week number (use a small date utility — `date-fns`'s `getISOWeek`/`startOfISOWeek` is the simplest correct option; add `date-fns` as a dependency if not already pulled in by `create-next-app`).
   - Compute: month total hours, hours-by-category-by-week (for the chart), week-by-week totals (for the table), and training-category sub-list hours for the month (reusing `plan-05`'s `isTrainingCategory` query shape, just widened to the month's date range).

3. **Month navigation component** (`src/components/summary/month-nav.tsx`): prev/next buttons compute adjacent `YYYY-MM` and navigate; a native `<input type="month">` or small picker; "This month" button jumps to the current calendar month.

4. **Page composition**:
   - Stats header (month total hours, etc. — mirror `plan-05`'s header style for consistency).
   - Bar chart: reuse `plan-05`'s `category-bar-chart.tsx` if its data shape generalizes to grouped/stacked-by-week data, otherwise extend it with a `groupBy` prop rather than forking a second chart component.
   - Week-by-week totals table (new, simple — one row per ISO week in the month, total hours column).
   - Training-category hours table: reuse `plan-05`'s `sortable-hours-table.tsx` unchanged, just fed month-range data instead of week-range data.

5. **Navigation entry point**: add a link/tab to `/summary/monthly` alongside `plan-05`'s weekly link in the shared shell.

## Files Touched
- `src/app/summary/monthly/[month]/page.tsx` (new)
- `src/components/summary/month-nav.tsx` (new)
- `src/components/summary/week-totals-table.tsx` (new)
- `src/components/summary/category-bar-chart.tsx` (extended from `plan-05`, not forked)
- `src/components/summary/sortable-hours-table.tsx` (reused from `plan-05`, unchanged)
- `package.json` (add `date-fns` if not already present)

## Verification
- Log entries spanning at least 2 different ISO weeks within one month (via `plan-04`), then load `/summary/monthly/[that-month]` and manually verify week groupings and totals against hand-calculation, paying attention to ISO weeks that span a month boundary (a week partially in the prior/next month should only count days actually within the selected month).
- Navigate prev/next month and via the month picker; confirm URL and data update correctly.
- "This month" jump returns to the current calendar month regardless of where navigation left off.
- Confirm the training-category table matches `plan-05`'s weekly table's category choice (same `isTrainingCategory` flag), just over the wider date range.
