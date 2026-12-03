import { NextResponse } from 'next/server'
import { getCurrentUserId } from '@/lib/get-current-user'
import { prisma } from '@/lib/prisma'
import { parseDateOnly } from '@/lib/date'

export async function PUT(request: Request) {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json().catch(() => null)
  const date = typeof body?.date === 'string' ? body.date : null
  const slot = typeof body?.slot === 'string' ? body.slot : null
  const taskIndex = Number.isInteger(body?.taskIndex) ? (body.taskIndex as number) : null
  const activity = typeof body?.activity === 'string' ? body.activity : ''
  const categoryId = typeof body?.categoryId === 'string' ? body.categoryId : null
  const detailId = typeof body?.detailId === 'string' ? body.detailId : null

  if (!date || !slot || taskIndex === null || taskIndex < 1 || taskIndex > 3) {
    return NextResponse.json({ error: 'date, slot, and taskIndex (1-3) are required.' }, { status: 400 })
  }

  if (categoryId) {
    const category = await prisma.category.findUnique({ where: { id: categoryId } })
    if (!category || category.userId !== userId) {
      return NextResponse.json({ error: 'Invalid categoryId.' }, { status: 400 })
    }
  }

  // detailId is only valid when it belongs to this row's category's sub-list
  // (spec-01/spec-04) — clearing/changing the category clears it otherwise.
  let validatedDetailId: string | null = null
  if (detailId && categoryId) {
    const detail = await prisma.categoryDetail.findUnique({ where: { id: detailId } })
    if (detail && detail.categoryId === categoryId) validatedDetailId = detailId
  }

  const dbDate = parseDateOnly(date)

  const entry = await prisma.dayEntry.upsert({
    where: { userId_date_slot_taskIndex: { userId, date: dbDate, slot, taskIndex } },
    create: { userId, date: dbDate, slot, taskIndex, activity, categoryId, detailId: validatedDetailId },
    update: { activity, categoryId, detailId: validatedDetailId },
  })

  return NextResponse.json(entry)
}
