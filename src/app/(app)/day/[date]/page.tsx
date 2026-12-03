import { redirect } from 'next/navigation'
import { getCurrentUserId } from '@/lib/get-current-user'
import { prisma } from '@/lib/prisma'
import { parseDateOnly, monthOf, todayLocalDateString } from '@/lib/date'
import { getOrSeedMonthGoals } from '@/lib/month-goals'
import { DayView } from '@/components/day/day-view'

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export default async function DayPage({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params
  if (!DATE_RE.test(date)) redirect(`/day/${todayLocalDateString()}`)

  const userId = await getCurrentUserId()
  if (!userId) redirect('/login')

  const month = monthOf(date)
  const dbDate = parseDateOnly(date)

  const [entries, lists, texts, food, categories, monthGoals] = await Promise.all([
    prisma.dayEntry.findMany({ where: { userId, date: dbDate } }),
    prisma.dayList.findMany({ where: { userId, date: dbDate } }),
    prisma.dayText.findMany({ where: { userId, date: dbDate } }),
    prisma.dayFood.findUnique({ where: { userId_date: { userId, date: dbDate } } }),
    prisma.category.findMany({
      where: { userId },
      orderBy: { sortOrder: 'asc' },
      include: { details: { orderBy: { sortOrder: 'asc' } } },
    }),
    getOrSeedMonthGoals(userId, month),
  ])

  return (
    <DayView
      key={date}
      date={date}
      month={month}
      categories={categories}
      initialEntries={entries}
      initialLists={lists}
      initialTexts={texts}
      initialFood={food ?? {}}
      initialMonthGoals={monthGoals.map((g) => ({ idx: g.idx, value: g.value ?? '', done: g.done }))}
    />
  )
}
