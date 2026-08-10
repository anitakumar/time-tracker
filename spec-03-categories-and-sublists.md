# 03 — Categories & Sub-Lists

Depends on: `spec-01-database-schema.md` (categories, category\_details tables), `spec-02-auth.md` (user scoping).

## Background

The original artifact hardcoded \~38 categories (key/label/color) and two detail lists (\~24 "Skills" sub-tags, 3 "Vision" areas). This app generalizes that: every category can optionally have its own sub-list, and both are fully user-editable.

## Requirements

- Users can create, rename, recolor, and reorder their own categories  
- Users can archive (not hard-delete) a category — archiving preserves historical time entries that reference it  
- Each category can optionally have its own sub-list of detail items (the generalized version of the artifact's skills/vision dropdowns)  
- Users can add, rename, reorder, and archive sub-list items per category  
- **Archived-category display**: past entries tagged with an archived category still show that category's original label/color, but are visually flagged as archived (e.g. muted style or "Archived" badge) and the category is excluded from the active dropdown going forward  
- Category manager UI: accessible from the day view (e.g. a "Manage categories" link/modal), lets users do all of the above without leaving the app

## Default Seed Data (for new signups)

Seed each new user's `categories` \+ `category_details` from the original artifact's defaults so the app is usable immediately:

- \~38 categories with their original keys, labels, and colors (Admin/Ops, Core Work, Meetings, Skills Training, Personal, etc. — full list carried over from the artifact's `CATEGORIES` array)  
- "Skills Training" category gets a sub-list of the \~24 original skill tags (AWS, PyTorch, Claude, Kubernetes, FastAPI, etc.)  
- "Vision" category gets a sub-list of Health, Housing, Work

## Open Question

- Any limit on number of categories or sub-items per user, or fully open-ended?

