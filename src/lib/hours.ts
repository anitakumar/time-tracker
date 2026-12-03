// Split-slot fractional-hours math — written once here so the day view,
// weekly summary (plan-05), and monthly summary (plan-06) never re-derive
// the rule independently.

export const TIME_SLOTS: string[] = (() => {
  const slots: string[] = []
  for (let minutes = 6 * 60; minutes < 24 * 60; minutes += 30) {
    const h = String(Math.floor(minutes / 60)).padStart(2, '0')
    const m = String(minutes % 60).padStart(2, '0')
    slots.push(`${h}:${m}`)
  }
  return slots
})()

export interface HoursEntry {
  categoryId: string | null
}

// Given all entries sharing one slot (up to 3 task rows), return per-category
// fractional hours. Rule: 0.5h divided evenly across however many of the
// tasks have a categoryId set; tasks without a category contribute 0.
export function computeSlotHours<T extends HoursEntry>(entriesInSlot: T[]): Record<string, number> {
  const withCategory = entriesInSlot.filter((e) => e.categoryId)
  if (withCategory.length === 0) return {}

  const share = 0.5 / withCategory.length
  const totals: Record<string, number> = {}
  for (const e of withCategory) {
    const id = e.categoryId as string
    totals[id] = (totals[id] ?? 0) + share
  }
  return totals
}

// Groups entries by `groupKey` (one group = one 30-minute slot) before
// applying computeSlotHours, then sums across groups. The caller decides
// what constitutes "the same slot": `entry.slot` alone for a single day
// (plan-04), or `${entry.date}|${entry.slot}` across many days (plan-05/06).
export function aggregateHoursByGroup<T extends HoursEntry>(
  entries: T[],
  groupKey: (entry: T) => string,
): Record<string, number> {
  const groups = new Map<string, T[]>()
  for (const entry of entries) {
    const key = groupKey(entry)
    const arr = groups.get(key)
    if (arr) arr.push(entry)
    else groups.set(key, [entry])
  }

  const totals: Record<string, number> = {}
  for (const groupEntries of groups.values()) {
    const slotHours = computeSlotHours(groupEntries)
    for (const [categoryId, hours] of Object.entries(slotHours)) {
      totals[categoryId] = (totals[categoryId] ?? 0) + hours
    }
  }
  return totals
}

export function totalHours(hoursByCategory: Record<string, number>): number {
  return Object.values(hoursByCategory).reduce((sum, h) => sum + h, 0)
}

// Same split-slot share rule as computeSlotHours, but buckets by an
// arbitrary caller-chosen key instead of categoryId — used by plan-05/06 to
// roll a training category's fractional hours up by sub-list item (detailId)
// rather than by category.
export function aggregateSharesByKey<T extends HoursEntry>(
  entries: T[],
  slotKey: (entry: T) => string,
  valueKey: (entry: T) => string,
): Record<string, number> {
  const groups = new Map<string, T[]>()
  for (const entry of entries) {
    const key = slotKey(entry)
    const arr = groups.get(key)
    if (arr) arr.push(entry)
    else groups.set(key, [entry])
  }

  const totals: Record<string, number> = {}
  for (const groupEntries of groups.values()) {
    const withCategory = groupEntries.filter((e) => e.categoryId)
    if (withCategory.length === 0) continue
    const share = 0.5 / withCategory.length
    for (const entry of withCategory) {
      const key = valueKey(entry)
      totals[key] = (totals[key] ?? 0) + share
    }
  }
  return totals
}
