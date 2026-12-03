import { NextResponse } from 'next/server'
import { getCurrentUserId } from '@/lib/get-current-user'
import { prisma } from '@/lib/prisma'
import { parseDateOnly } from '@/lib/date'
import { DAY_FOOD_FIELDS, isOneOf, type DayFoodField } from '@/lib/day-fields'

export async function PUT(request: Request) {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json().catch(() => null)
  const date = typeof body?.date === 'string' ? body.date : null
  const field = isOneOf(DAY_FOOD_FIELDS, body?.field) ? body.field : null
  const value = typeof body?.value === 'string' ? body.value : ''

  if (!date || !field) {
    return NextResponse.json({ error: 'date and field are required.' }, { status: 400 })
  }

  const dbDate = parseDateOnly(date)
  const data: Partial<Record<DayFoodField, string>> = { [field]: value }

  const entry = await prisma.dayFood.upsert({
    where: { userId_date: { userId, date: dbDate } },
    create: { userId, date: dbDate, ...data },
    update: data,
  })

  return NextResponse.json(entry)
}
