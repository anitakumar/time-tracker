import { NextResponse } from 'next/server'
import { getCurrentUserId } from '@/lib/get-current-user'
import { prisma } from '@/lib/prisma'
import { parseDateOnly } from '@/lib/date'
import { DAY_LIST_FIELDS, isOneOf } from '@/lib/day-fields'

export async function PUT(request: Request) {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json().catch(() => null)
  const date = typeof body?.date === 'string' ? body.date : null
  const fieldName = isOneOf(DAY_LIST_FIELDS, body?.fieldName) ? body.fieldName : null
  const idx = Number.isInteger(body?.idx) ? (body.idx as number) : null
  const value = typeof body?.value === 'string' ? body.value : ''

  if (!date || !fieldName || idx === null) {
    return NextResponse.json({ error: 'date, fieldName, and idx are required.' }, { status: 400 })
  }

  const dbDate = parseDateOnly(date)
  const entry = await prisma.dayList.upsert({
    where: { userId_date_fieldName_idx: { userId, date: dbDate, fieldName, idx } },
    create: { userId, date: dbDate, fieldName, idx, value },
    update: { value },
  })

  return NextResponse.json(entry)
}
