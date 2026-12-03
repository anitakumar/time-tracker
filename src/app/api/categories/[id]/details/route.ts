import { NextResponse } from 'next/server'
import { getCurrentUserId } from '@/lib/get-current-user'
import { prisma } from '@/lib/prisma'
import { getOwnedCategory, reorderCategoryDetails } from '@/lib/categories'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id: categoryId } = await params
  const category = await getOwnedCategory(userId, categoryId)
  if (!category) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const body = await request.json().catch(() => null)
  const value = typeof body?.value === 'string' ? body.value.trim() : null
  if (!value) return NextResponse.json({ error: 'value is required.' }, { status: 400 })

  const max = await prisma.categoryDetail.aggregate({ where: { categoryId }, _max: { sortOrder: true } })
  const sortOrder = (max._max.sortOrder ?? -1) + 1

  const detail = await prisma.categoryDetail.create({ data: { categoryId, value, sortOrder } })
  return NextResponse.json(detail, { status: 201 })
}

// Bulk reorder of this category's sub-list — same "full array" approach as
// the category-level reorder (plan-03 step 3).
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id: categoryId } = await params
  const body = await request.json().catch(() => null)
  const orderedIds = Array.isArray(body?.orderedIds) ? body.orderedIds.filter((id: unknown) => typeof id === 'string') : null

  if (!orderedIds || orderedIds.length === 0) {
    return NextResponse.json({ error: 'orderedIds is required.' }, { status: 400 })
  }

  const ok = await reorderCategoryDetails(userId, categoryId, orderedIds)
  if (!ok) return NextResponse.json({ error: 'Category not found, or one or more items were not found.' }, { status: 400 })

  return NextResponse.json({ ok: true })
}
