// Pure date helpers, safe for both client and server. "Today" is always
// derived from the browser's local date (plan-01's date/timezone decision)
// — the server never derives it from its own clock.

export function todayLocalDateString(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// "YYYY-MM-DD" -> UTC-midnight Date, matching the `@db.Date` columns.
export function parseDateOnly(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00.000Z`)
}

export function formatDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10)
}

export function addDays(dateStr: string, delta: number): string {
  const d = parseDateOnly(dateStr)
  d.setUTCDate(d.getUTCDate() + delta)
  return formatDateOnly(d)
}

export function monthOf(dateStr: string): string {
  return dateStr.slice(0, 7)
}

export function previousMonth(month: string): string {
  const [year, m] = month.split('-').map(Number)
  const d = new Date(Date.UTC(year, m - 1, 1))
  d.setUTCMonth(d.getUTCMonth() - 1)
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
}

export function nextMonth(month: string): string {
  const [year, m] = month.split('-').map(Number)
  const d = new Date(Date.UTC(year, m - 1, 1))
  d.setUTCMonth(d.getUTCMonth() + 1)
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
}

// First/last "YYYY-MM-DD" of a calendar month.
export function monthDateRange(month: string): { start: string; end: string } {
  const [year, m] = month.split('-').map(Number)
  const lastDay = new Date(Date.UTC(year, m, 0)).getUTCDate()
  return { start: `${month}-01`, end: `${month}-${String(lastDay).padStart(2, '0')}` }
}

// Monday of the ISO week containing this date, kept in UTC to match the
// project's date/timezone decision (see the note at the top of this file) —
// deliberately not date-fns, which resolves week boundaries in local time.
export function isoWeekStart(dateStr: string): string {
  const d = parseDateOnly(dateStr)
  const day = d.getUTCDay() // 0 = Sun .. 6 = Sat
  const diffToMonday = (day + 6) % 7
  d.setUTCDate(d.getUTCDate() - diffToMonday)
  return formatDateOnly(d)
}
