import { NextResponse } from 'next/server'
import { getCurrentUserId } from '@/lib/get-current-user'
import { prisma } from '@/lib/prisma'
import { slugify } from '@/lib/category-utils'
import { reorderCategories } from '@/lib/categories'

// Active + archived — the client decides what to show (spec-03).
export async function GET() {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const categories = await prisma.category.findMany({
    where: { userId },
    orderBy: { sortOrder: 'asc' },
    include: { details: { orderBy: { sortOrder: 'asc' } } },
  })

  return NextResponse.json(categories)
}

export async function POST(request: Request) {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json().catch(() => null)
  const label = typeof body?.label === 'string' ? body.label.trim() : null
  const color = typeof body?.color === 'string' ? body.color.trim() : null

  if (!label || !color) {
    return NextResponse.json({ error: 'label and color are required.' }, { status: 400 })
  }

  const key = slugify(label)
  const existing = await prisma.category.findUnique({ where: { userId_key: { userId, key } } })
  if (existing) {
    return NextResponse.json({ error: 'A category with this name already exists.' }, { status: 409 })
  }

  const max = await prisma.category.aggregate({ where: { userId }, _max: { sortOrder: true } })
  const sortOrder = (max._max.sortOrder ?? -1) + 1

  const category = await prisma.category.create({
    data: { userId, key, label, color, sortOrder },
    include: { details: true },
  })

  return NextResponse.json(category, { status: 201 })
}

// Bulk reorder: body is { orderedIds: string[] } — the full active-category
// order, not a single-item drag delta (plan-03 step 3).
export async function PATCH(request: Request) {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json().catch(() => null)
  const orderedIds = Array.isArray(body?.orderedIds) ? body.orderedIds.filter((id: unknown) => typeof id === 'string') : null

  if (!orderedIds || orderedIds.length === 0) {
    return NextResponse.json({ error: 'orderedIds is required.' }, { status: 400 })
  }

  const ok = await reorderCategories(userId, orderedIds)
  if (!ok) return NextResponse.json({ error: 'One or more categories were not found.' }, { status: 400 })

  return NextResponse.json({ ok: true })
}
