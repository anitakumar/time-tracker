# Plan 05 — Weekly Summary

Source: `.claude/specs/spec-05-weekly-summary.md`
Depends on: `plan-01-database-schema.md`, `plan-02-auth.md`, `plan-03-categories-and-sublists.md`, `plan-04-day-view.md` (reads `day_entries`, reuses `src/lib/hours.ts`)
Stack decisions: `react-chartjs-2` + `chart.js`, npm

## Context
Read-only aggregation view over data the day view already writes. The main design decision this plan must resolve is the spec's flagged open question: the original artifact hardcoded a "skills-training hours" table to one specific category, but categories are now user-defined.

## Open Question To Resolve First
Per `spec-05-weekly-summary.md`: generalize the skills-training table to "whichever category the user designates as their training category," or make it configurable. Recommended approach: add a `isTrainingCategory: boolean` flag to the `Category` model (small addition to `plan-01`'s schema, or an `ALTER TABLE` migration on top of it) that the user can toggle in the category manager (`plan-03`'s UI, one extra checkbox/star icon), defaulting to true on whichever category the seed data (`plan-03` step 1) provides as "Skills Training." The weekly/monthly table then just queries `CategoryDetail` hours for whichever category(ies) have that flag set, instead of matching a hardcoded key. **Confirm this approach with the user before implementing** — it changes the schema from `plan-01` after the fact.

## Goals
- Stats summary for the trailing 7 days (total hours logged, days with entries).
- Bar chart: hours by category, last 7 days.
- Sortable table: hours by sub-list item for the designated training category(ies).

## Steps

1. **Schema addition** (coordinate with `plan-01`): add `isTrainingCategory Boolean @default(false)` to `Category`; migrate; update `plan-03`'s seed data to set it `true` on "Skills Training."

2. **Data route** `src/app/api/summary/weekly/route.ts` (or a server component fetching directly via Prisma — prefer direct server-component data fetching over a separate API route here since this is a read-only server-rendered page, consistent with Next.js App Router conventions):
   - Accepts an optional `?end=YYYY-MM-DD` (defaults to today) to support "last 7 days ending on X" if the UI ever needs it; v1 can hardcode `today`.
   - Query `DayEntry` for `date BETWEEN today-6 AND today`, scoped to `session.user.id`, `include: { category: true, detail: true }`.
   - Run results through `src/lib/hours.ts` (from `plan-04`) to get fractional per-category hours per day, then aggregate:
     - Total hours logged in the window.
     - Count of distinct dates with at least one non-empty entry ("days with entries").
     - Hours-by-category totals (for the bar chart).
     - Hours-by-sub-list-item, filtered to categories where `isTrainingCategory = true` (for the table).

3. **Page** `src/app/summary/weekly/page.tsx`:
   - Stats header (total hours, days with entries).
   - Bar chart via `react-chartjs-2` `<Bar>`, one bar per category, colored using each category's stored `color`.
   - Sortable table (client component, sort toggled on the "Hours" column header) of training-category sub-list items and their hours.
   - Reuse `plan-03`'s archived-category lookup helper so a week that includes entries against a since-archived category still renders correctly in the chart/table.

4. **Navigation entry point**: add a link/tab to reach `/summary/weekly` from the day view's header/shell (extends `plan-04`'s layout, minor addition — not a new nav system).

## Files Touched
- `prisma/schema.prisma` (add `isTrainingCategory` field — coordinate with `plan-01`)
- `src/app/summary/weekly/page.tsx` (new)
- `src/components/summary/category-bar-chart.tsx` (new, reusable by `plan-06`)
- `src/components/summary/sortable-hours-table.tsx` (new, reusable by `plan-06`)
- `src/lib/hours.ts` (extended if needed for range aggregation, otherwise reused as-is)

## Verification
- Log entries across at least 3 categories over several days (via `plan-04`'s day view), including a split slot, then load `/summary/weekly` and manually verify the total hours and per-category breakdown match by hand-calculation.
- Mark a category as the training category via `plan-03`'s UI; confirm the table updates to reflect that category's sub-list hours.
- Archive a category mid-week that has entries in the window; confirm the bar chart still shows its hours (via the archived lookup) rather than dropping them.
- Sort the table by hours ascending/descending; confirm order changes correctly.
