// Pure helpers only — no server-only imports (prisma, etc.) — so this file
// is safe to import from client components (e.g. plan-04's day view).

export function slugify(label: string): string {
  return (
    label
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'category'
  )
}

// Archived categories are excluded from active dropdowns but must still
// resolve their original label/color when rendering historical day_entries
// (spec-03). Always look up against the full (active + archived) list.
export function getCategoryById<T extends { id: string }>(
  categories: T[],
  id: string | null | undefined,
): T | undefined {
  if (!id) return undefined
  return categories.find((category) => category.id === id)
}
