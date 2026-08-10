# 05 — Weekly Summary

Depends on: `spec-01-database-schema.md`, `spec-02-auth.md`, `spec-03-categories-and-sublists.md`, `spec-04-day-view.md` (reads the same `day_entries`).

## Requirements

- Stats summary for the last 7 days (e.g. total hours logged, days with entries)  
- Bar chart: hours by category, last 7 days (Chart.js)  
- Table: skills-training hours in the last 7 days, sortable by hours column  
  - Note: in v1 the artifact hardcoded this to the "Skills Training" category specifically. Since categories are now user-defined (`spec-03`), generalize this to: a table of hours-by-sub-list-item for whichever category the user designates as their "training" category, or make it configurable — decide during implementation and confirm with the user if ambiguous.

## Data

Aggregates `day_entries` (and their `category_id`/`detail_id`) for `date` in `[today - 6, today]`, scoped to the logged-in user, accounting for split-slot fractional hours as described in `spec-04-day-view.md`.  
