import { prisma } from '@/lib/prisma'

// If the current month has no MonthGoals rows yet, seed them from the most
// recent prior month that has rows (sticky default) — done on first
// read/write of a new month rather than requiring a cron job (spec-04).
// `done` resets to false for the new month; `value` carries over.
export async function getOrSeedMonthGoals(userId: string, month: string) {
  const existing = await prisma.monthGoals.findMany({
    where: { userId, month },
    orderBy: { idx: 'asc' },
  })
  if (existing.length > 0) return existing

  const priorMonth = await prisma.monthGoals.findFirst({
    where: { userId, month: { lt: month } },
    orderBy: { month: 'desc' },
    select: { month: true },
  })
  if (!priorMonth) return []

  const priorGoals = await prisma.monthGoals.findMany({
    where: { userId, month: priorMonth.month },
    orderBy: { idx: 'asc' },
  })

  return prisma.$transaction(
    priorGoals.map((g) =>
      prisma.monthGoals.create({
        data: { userId, month, idx: g.idx, value: g.value, done: false },
      }),
    ),
  )
}
