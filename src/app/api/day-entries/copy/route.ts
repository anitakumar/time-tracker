import { NextResponse } from 'next/server'
import { getCurrentUserId } from '@/lib/get-current-user'
import { prisma } from '@/lib/prisma'
import { addDays, parseDateOnly } from '@/lib/date'

// Copies only the previous date's DayEntry rows (grid) into the current
// date — journaling fields are explicitly excluded (spec-04).
export async function POST(request: Request) {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json().catch(() => null)
  const date = typeof body?.date === 'string' ? body.date : null
  if (!date) return NextResponse.json({ error: 'date is required.' }, { status: 400 })

  const previousDate = addDays(date, -1)
  const sourceEntries = await prisma.dayEntry.findMany({
    where: { userId, date: parseDateOnly(previousDate) },
  })

  const targetDate = parseDateOnly(date)

  await prisma.$transaction(
    sourceEntries.map((e) =>
      prisma.dayEntry.upsert({
        where: { userId_date_slot_taskIndex: { userId, date: targetDate, slot: e.slot, taskIndex: e.taskIndex } },
        create: {
          userId,
          date: targetDate,
          slot: e.slot,
          taskIndex: e.taskIndex,
          activity: e.activity,
          categoryId: e.categoryId,
          detailId: e.detailId,
        },
        update: { activity: e.activity, categoryId: e.categoryId, detailId: e.detailId },
      }),
    ),
  )

  return NextResponse.json({ copied: sourceEntries.length })
}
