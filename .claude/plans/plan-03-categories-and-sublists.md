# Plan 03 — Categories & Sub-Lists

Source: `.claude/specs/spec-03-categories-and-sublists.md`
Depends on: `plan-01-database-schema.md` (Category, CategoryDetail), `plan-02-auth.md` (user scoping, seeding hook)
Stack decisions: Prisma, Tailwind, npm

## Context
The day view (`plan-04`) can't render a category dropdown without this, and new-user seeding (`plan-02`) can't fire without a seed function to call. This plan is the first slice with real user-facing CRUD and the first place the "every query scoped to session user" pattern from `plan-02` gets exercised.

## Goals
- CRUD API for categories (create, rename, recolor, reorder, archive — no hard delete).
- CRUD API for each category's sub-list (`CategoryDetail`: add, rename, reorder, archive).
- Seed function producing the ~38 default categories + Skills Training (~24 items) + Vision (3 items) sub-lists, callable from `plan-02`'s signup/OAuth-createUser hooks.
- A "Manage categories" modal/page reachable from the day view.

## Steps

1. **Define default seed data** in `src/lib/seed-defaults.ts`:
   - Port the original artifact's `CATEGORIES` array (keys/labels/colors) as a plain TS constant — this data isn't in the spec files (spec references "the artifact's `CATEGORIES` array" without inlining it), so **flag to the user**: either they supply the original artifact source, or a reasonable placeholder set of ~38 categories across the named groups (Admin/Ops, Core Work, Meetings, Skills Training, Personal, etc.) gets drafted and should be reviewed before going live.
   - Skills Training sub-list: ~24 skill tags (AWS, PyTorch, Claude, Kubernetes, FastAPI, etc. — same caveat, confirm the full list against the original artifact if available).
   - Vision sub-list: Health, Housing, Work.

2. **Seed function** `seedDefaultCategoriesForUser(userId: string)`:
   - Bulk-inserts default `Category` rows with `sortOrder` matching array order.
   - For "Skills Training" and "Vision" categories, bulk-inserts their `CategoryDetail` rows.
   - Wrap in a Prisma transaction so a partial seed never happens.
   - Wire this into `plan-02`'s `events.createUser` callback and the credentials-signup route (both call sites noted in `plan-02` step 3/4).

3. **API routes** (`src/app/api/categories/*`), every handler starting with `const session = await auth(); if (!session) return 401`:
   - `GET /api/categories` — list current user's categories (active + archived, client decides what to show), each with its `categoryDetails`.
   - `POST /api/categories` — create (label, color; `key` slugified server-side from label; `sortOrder` = max+1).
   - `PATCH /api/categories/[id]` — rename/recolor/reorder/archive. Verify `category.userId === session.user.id` before applying (never trust the `id` alone).
   - `POST /api/categories/[id]/details` — add a sub-list item.
   - `PATCH /api/categories/[id]/details/[detailId]` — rename/reorder/archive a sub-list item.
   - No hard-delete endpoints — archiving is the only removal path, per spec.
   - Reordering: accept either a full reordered array of ids (simplest to implement — reassign `sortOrder` sequentially in a transaction) rather than single-item drag deltas.

4. **Category manager UI** (`src/components/category-manager/`):
   - A modal opened from a "Manage categories" link/button in the day-view layout (the link itself lives in `plan-04`'s shell, but build the modal component here so it's ready to wire in).
   - List of active categories (label, color swatch, drag-or-up/down reorder, archive button, expand to manage its sub-list) + a collapsed/separate section for archived categories (view-only, "Archived" badge, no re-activate in v1 unless the user wants that — flag as an open question if it matters).
   - "Add category" form (label + color picker).
   - Per-category sub-list editor (add/rename/reorder/archive items), only shown/enabled for categories that have or are gaining detail items.

5. **Archived-category display rule** (spec requirement, also consumed by `plan-04`/`plan-05`/`plan-06`): archived categories are excluded from the active dropdown but must still resolve to their original label/color when rendering historical `day_entries`. Implement this as a shared helper, e.g. `getCategoryById(categories, id)` that looks in the full (active + archived) list, so day-view and summary rendering don't each reimplement it.

## Files Touched
- `src/lib/seed-defaults.ts` (new)
- `src/lib/categories.ts` (new — seed function + shared lookup helper)
- `src/app/api/categories/route.ts`, `src/app/api/categories/[id]/route.ts`, `src/app/api/categories/[id]/details/route.ts`, `src/app/api/categories/[id]/details/[detailId]/route.ts` (new)
- `src/components/category-manager/*` (new)

## Verification
- New signup (email or OAuth) immediately has ~38 categories with Skills Training and Vision sub-lists populated — confirm via `GET /api/categories`.
- Create, rename, recolor, and reorder a category through the UI; confirm persisted via page refresh.
- Archive a category that has existing `day_entries` referencing it (once `plan-04` exists to create test entries) — confirm it disappears from the active dropdown but the historical entry still displays its label/color with an archived flag.
- As a second user, confirm `GET /api/categories` returns only that user's own categories, and a crafted `PATCH /api/categories/[someone-elses-id]` is rejected.
