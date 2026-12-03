import { NextResponse } from 'next/server'
import { getCurrentUserId } from '@/lib/get-current-user'
import { prisma } from '@/lib/prisma'

// Rename / archive a single sub-list item. No hard-delete (spec-03).
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; detailId: string }> },
) {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id: categoryId, detailId } = await params

  const detail = await prisma.categoryDetail.findUnique({
    where: { id: detailId },
    include: { category: true },
  })

  if (!detail || detail.categoryId !== categoryId || detail.category.userId !== userId) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const body = await request.json().catch(() => null)
  const data: { value?: string; archived?: boolean } = {}

  if (typeof body?.value === 'string' && body.value.trim()) data.value = body.value.trim()
  if (typeof body?.archived === 'boolean') data.archived = body.archived

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: 'No valid fields to update.' }, { status: 400 })
  }

  const updated = await prisma.categoryDetail.update({ where: { id: detailId }, data })
  return NextResponse.json(updated)
}
