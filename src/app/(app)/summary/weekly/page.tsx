import { redirect } from 'next/navigation'
import { getCurrentUserId } from '@/lib/get-current-user'
import { prisma } from '@/lib/prisma'
import { parseDateOnly, formatDateOnly, addDays, todayLocalDateString } from '@/lib/date'
import { aggregateHoursByGroup, aggregateSharesByKey, totalHours } from '@/lib/hours'
import { CategoryBarChart } from '@/components/summary/category-bar-chart'
import { SortableHoursTable } from '@/components/summary/sortable-hours-table'

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export default async function WeeklySummaryPage({
  searchParams,
}: {
  searchParams: Promise<{ end?: string }>
}) {
  const userId = await getCurrentUserId()
  if (!userId) redirect('/login')

  const { end } = await searchParams
  // v1 hardcodes "today" server-side (plan-05 step 2) rather than threading
  // the browser's local date through like the day view does.
  const endDate = end && DATE_RE.test(end) ? end : todayLocalDateString()
  const startDate = addDays(endDate, -6)

  const [rawEntries, categories] = await Promise.all([
    prisma.dayEntry.findMany({
      where: { userId, date: { gte: parseDateOnly(startDate), lte: parseDateOnly(endDate) } },
      select: { date: true, slot: true, activity: true, categoryId: true, detailId: true },
    }),
    prisma.category.findMany({ where: { userId }, include: { details: true } }),
  ])

  const entries = rawEntries.map((e) => ({
    dateKey: formatDateOnly(e.date),
    slot: e.slot,
    activity: e.activity,
    categoryId: e.categoryId,
    detailId: e.detailId,
  }))

  const hoursByCategory = aggregateHoursByGroup(entries, (e) => `${e.dateKey}|${e.slot}`)
  const total = totalHours(hoursByCategory)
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
      <div>
        <h1 className="text-lg font-semibold">Weekly Summary</h1>
        <p className="text-sm text-gray-500">
          {startDate} – {endDate}
        </p>
      </div>

      <div className="flex gap-6 text-sm">
        <div>
          <span className="font-semibold">{total.toFixed(2)}h</span> total logged
        </div>
        <div>
          <span className="font-semibold">{daysWithEntries}</span> / 7 days with entries
        </div>
      </div>

      <section>
        <h2 className="mb-2 text-sm font-medium text-gray-600">Hours by category</h2>
        <CategoryBarChart categories={categories} hoursByCategory={hoursByCategory} />
      </section>

      <section>
        <h2 className="mb-2 text-sm font-medium text-gray-600">Skills training hours</h2>
        {trainingCategoryIds.size === 0 ? (
          <p className="text-sm text-gray-500">
            No category is marked as a training category yet — set one in Manage categories.
          </p>
        ) : (
          <SortableHoursTable rows={trainingRows} emptyLabel="No training hours logged in this range." />
        )}
      </section>
    </div>
  )
}
