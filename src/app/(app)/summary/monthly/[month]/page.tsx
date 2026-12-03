import { redirect } from 'next/navigation'
import { getCurrentUserId } from '@/lib/get-current-user'
import { prisma } from '@/lib/prisma'
import { parseDateOnly, formatDateOnly, addDays, monthDateRange, isoWeekStart, monthOf, todayLocalDateString } from '@/lib/date'
import { aggregateHoursByGroup, aggregateSharesByKey, totalHours } from '@/lib/hours'
import { CategoryBarChart } from '@/components/summary/category-bar-chart'
import { SortableHoursTable } from '@/components/summary/sortable-hours-table'
import { WeekTotalsTable } from '@/components/summary/week-totals-table'
import { MonthNav } from '@/components/summary/month-nav'

const MONTH_RE = /^\d{4}-\d{2}$/

interface EntryRow {
  dateKey: string
  slot: string
  activity: string | null
  categoryId: string | null
  detailId: string | null
}

export default async function MonthlySummaryPage({ params }: { params: Promise<{ month: string }> }) {
  const userId = await getCurrentUserId()
  if (!userId) redirect('/login')

  const { month } = await params
  if (!MONTH_RE.test(month)) redirect(`/summary/monthly/${monthOf(todayLocalDateString())}`)

  const { start, end } = monthDateRange(month)

  const [rawEntries, categories] = await Promise.all([
    prisma.dayEntry.findMany({
      where: { userId, date: { gte: parseDateOnly(start), lte: parseDateOnly(end) } },
      select: { date: true, slot: true, activity: true, categoryId: true, detailId: true },
    }),
    prisma.category.findMany({ where: { userId }, include: { details: true } }),
  ])

  const entries: EntryRow[] = rawEntries.map((e) => ({
    dateKey: formatDateOnly(e.date),
    slot: e.slot,
    activity: e.activity,
    categoryId: e.categoryId,
    detailId: e.detailId,
  }))

  // Every ISO week (Monday-start) that overlaps the month, in order — weeks
  // with zero entries still get a row/bar so the breakdown spans the month.
  const weekStarts: string[] = []
  for (let d = start; d <= end; d = addDays(d, 1)) {
    const ws = isoWeekStart(d)
    if (!weekStarts.includes(ws)) weekStarts.push(ws)
  }
  weekStarts.sort()

  const entriesByWeek = new Map<string, EntryRow[]>()
  for (const ws of weekStarts) entriesByWeek.set(ws, [])
  for (const e of entries) entriesByWeek.get(isoWeekStart(e.dateKey))?.push(e)

  const weekRows = weekStarts.map((weekStart) => {
    const weekEntries = entriesByWeek.get(weekStart) ?? []
    const hoursByCategory = aggregateHoursByGroup(weekEntries, (e) => `${e.dateKey}|${e.slot}`)
    return { weekStart, hoursByCategory, total: totalHours(hoursByCategory) }
  })

  const monthTotal = weekRows.reduce((sum, w) => sum + w.total, 0)
  const daysWithEntries = new Set(
    entries.filter((e) => e.categoryId || (e.activity && e.activity.trim())).map((e) => e.dateKey),
  ).size

  const trainingCategoryIds = new Set(categories.filter((c) => c.isTrainingCategory).map((c) => c.id))
  const trainingEntries = entries.filter((e) => e.categoryId && trainingCategoryIds.has(e.categoryId))
  const hoursByDetail = aggregateSharesByKey(
    trainingEntries,
    (e) => `${e.dateKey}|${e.slot}`,
    (e) => e.detailId ?? '',
  )

  const detailLabelById = new Map<string, string>()
  for (const c of categories) for (const d of c.details) detailLabelById.set(d.id, d.value)

  const trainingRows = Object.entries(hoursByDetail).map(([detailId, hours]) => ({
    id: detailId || '(no sub-list item)',
    label: detailId ? (detailLabelById.get(detailId) ?? 'Archived item') : '(No sub-list item)',
    hours,
  }))

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold">Monthly Summary</h1>
          <p className="text-sm text-gray-500">{month}</p>
        </div>
        <MonthNav month={month} />
      </div>

      <div className="flex gap-6 text-sm">
        <div>
          <span className="font-semibold">{monthTotal.toFixed(2)}h</span> total logged
        </div>
        <div>
          <span className="font-semibold">{daysWithEntries}</span> days with entries
        </div>
      </div>

      <section>
        <h2 className="mb-2 text-sm font-medium text-gray-600">Hours by category, by week</h2>
        <CategoryBarChart
          categories={categories}
          series={weekRows.map((w) => ({ label: w.weekStart, hoursByCategory: w.hoursByCategory }))}
        />
      </section>

      <section>
        <h2 className="mb-2 text-sm font-medium text-gray-600">Week totals</h2>
        <WeekTotalsTable rows={weekRows.map((w) => ({ weekStart: w.weekStart, total: w.total }))} />
      </section>

      <section>
        <h2 className="mb-2 text-sm font-medium text-gray-600">Skills training hours</h2>
        {trainingCategoryIds.size === 0 ? (
          <p className="text-sm text-gray-500">
            No category is marked as a training category yet — set one in Manage categories.
          </p>
        ) : (
          <SortableHoursTable rows={trainingRows} emptyLabel="No training hours logged this month." />
        )}
      </section>
    </div>
  )
}
