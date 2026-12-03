import { NextResponse } from 'next/server'
import { getCurrentUserId } from '@/lib/get-current-user'
import { prisma } from '@/lib/prisma'
import { parseDateOnly } from '@/lib/date'

// Wipes only this date's grid + journaling fields — MonthGoals is
// month-scoped and must NOT be touched (spec-04, explicit).
export async function DELETE(_request: Request, { params }: { params: Promise<{ date: string }> }) {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { date } = await params
  const dbDate = parseDateOnly(date)

  await prisma.$transaction([
    prisma.dayEntry.deleteMany({ where: { userId, date: dbDate } }),
    prisma.dayList.deleteMany({ where: { userId, date: dbDate } }),
    prisma.dayText.deleteMany({ where: { userId, date: dbDate } }),
    prisma.dayFood.deleteMany({ where: { userId, date: dbDate } }),
  ])

  return NextResponse.json({ ok: true })
}
