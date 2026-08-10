# 06 — Monthly Summary

Depends on: `spec-01-database-schema.md`, `spec-02-auth.md`, `spec-03-categories-and-sublists.md`, `spec-04-day-view.md` (reads the same `day_entries`).

## Requirements

- Month navigation: prev/next month buttons, a month picker, "This month" jump button  
- Stats summary for the selected month  
- Bar chart: hours by category, broken down by week (Chart.js)  
- Table: week-by-week totals for the selected month  
- Table: skills-training hours for the month (same generalization note as `spec-05-weekly-summary.md` — decide how this maps to user-defined categories)

## Data

Aggregates `day_entries` for all dates within the selected calendar month, scoped to the logged-in user, grouped by ISO week for the chart/table, accounting for split-slot fractional hours as described in `spec-04-day-view.md`.  
