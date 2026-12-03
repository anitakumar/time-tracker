import { NextResponse } from 'next/server'
import { getCurrentUserId } from '@/lib/get-current-user'
import { prisma } from '@/lib/prisma'
import { getOrSeedMonthGoals } from '@/lib/month-goals'

const MONTH_RE = /^\d{4}-\d{2}$/

export async function GET(request: Request) {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const month = new URL(request.url).searchParams.get('month')
  if (!month || !MONTH_RE.test(month)) {
    return NextResponse.json({ error: 'A valid month (YYYY-MM) query param is required.' }, { status: 400 })
  }

  const goals = await getOrSeedMonthGoals(userId, month)
  return NextResponse.json(goals)
}

// MonthGoals is shared across every day in the month (userId, month) — never
// go through the date-scoped save path (spec-04).
export async function PUT(request: Request) {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json().catch(() => null)
  const month = typeof body?.month === 'string' && MONTH_RE.test(body.month) ? body.month : null
  const idx = Number.isInteger(body?.idx) ? (body.idx as number) : null
  const value = typeof body?.value === 'string' ? body.value : ''
  const done = typeof body?.done === 'boolean' ? body.done : false

  if (!month || idx === null) {
    return NextResponse.json({ error: 'month and idx are required.' }, { status: 400 })
  }

  const goal = await prisma.monthGoals.upsert({
    where: { userId_month_idx: { userId, month, idx } },
    create: { userId, month, idx, value, done },
    update: { value, done },
  })

  return NextResponse.json(goal)
}
