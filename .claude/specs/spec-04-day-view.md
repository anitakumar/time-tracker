# 04 — Day View ("Today's Sheet")

Depends on: `spec-01-database-schema.md`, `spec-02-auth.md`, `spec-03-categories-and-sublists.md`.

The main screen — a daily planner \+ 30-minute time grid.

## Date Navigation

- Prev/next day buttons, a date picker, and a "Today" jump button  
- Actions: copy previous day's time grid into current day (grid only, not journaling fields), clear day (wipes only the current date's grid \+ journaling fields, not month-scoped goals), copy day's summary to clipboard

## Journaling Sections

- **Goals of the Month**: numbered checklist, shared across every day in the same calendar month; auto-seeds a new month from the previous month's values (sticky default), editable per item  
- **Plan for the day**: numbered checklist, top 10 priorities  
- **Food plan**: breakfast, lunch, dinner, snack 1–3, water (free text each)  
- **Gratitude list** and **What are you proud of**: two side-by-side numbered lists  
- **Asking**: numbered list  
- **Listen**: free text  
- **Progress on personal boundaries** and **What could I do better**: side-by-side free text  
- **Affirmations**: free text

## Time Grid

- 36 fixed 30-minute slots, 06:00–23:30 (static, not user-editable)  
- Per slot: activity (free text), category (dropdown from the user's active categories), detail (dropdown from that category's sub-list, disabled/cleared if the category has none)  
- Split: each slot supports up to 3 concurrent tasks; the 0.5h is divided evenly across however many tasks have a category set (e.g. 2 tasks \= 0.25h each)  
- Selecting a category auto-filters the detail dropdown to that category's sub-list; changing/clearing a category clears its detail value  
- Hour totals must correctly account for split slots — sum fractional shares per category, never double-count a slot

## Summary Panel (on this page)

- Day stats: total hours logged, etc.  
- Time-by-category bar breakdown for the day

## Behavior

- All edits autosave — no explicit save button; debounce writes to the DB (e.g. 500ms after last keystroke, or on blur)  
- All reads/writes scoped to the logged-in user (see `spec-02-auth.md`)

