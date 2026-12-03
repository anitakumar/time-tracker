import { NextResponse } from 'next/server'
import { getCurrentUserId } from '@/lib/get-current-user'
import { prisma } from '@/lib/prisma'
import { getOwnedCategory } from '@/lib/categories'

// Rename / recolor / archive a single category. No hard-delete — archiving
// is the only removal path (spec-03).
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const category = await getOwnedCategory(userId, id)
  if (!category) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const body = await request.json().catch(() => null)
  const data: { label?: string; color?: string; archived?: boolean; isTrainingCategory?: boolean } = {}

  if (typeof body?.label === 'string' && body.label.trim()) data.label = body.label.trim()
  if (typeof body?.color === 'string' && body.color.trim()) data.color = body.color.trim()
  if (typeof body?.archived === 'boolean') data.archived = body.archived
  if (typeof body?.isTrainingCategory === 'boolean') data.isTrainingCategory = body.isTrainingCategory

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: 'No valid fields to update.' }, { status: 400 })
  }

  const updated = await prisma.category.update({
    where: { id },
    data,
    include: { details: { orderBy: { sortOrder: 'asc' } } },
  })

  return NextResponse.json(updated)
}
