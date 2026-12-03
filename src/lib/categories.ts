import { prisma } from '@/lib/prisma'
import { DEFAULT_CATEGORIES } from '@/lib/seed-defaults'

// Server-only (imports prisma). For the client-safe getCategoryById/slugify
// helpers, import from '@/lib/category-utils' instead.

export async function seedDefaultCategoriesForUser(userId: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    for (const [index, def] of DEFAULT_CATEGORIES.entries()) {
      const category = await tx.category.create({
        data: {
          userId,
          key: def.key,
          label: def.label,
          color: def.color,
          sortOrder: index,
          isTrainingCategory: def.isTrainingCategory ?? false,
        },
      })

      if (def.details?.length) {
        await tx.categoryDetail.createMany({
          data: def.details.map((value, detailIndex) => ({
            categoryId: category.id,
            value,
            sortOrder: detailIndex,
          })),
        })
      }
    }
  })
}

export async function getOwnedCategory(userId: string, categoryId: string) {
  const category = await prisma.category.findUnique({ where: { id: categoryId } })
  if (!category || category.userId !== userId) return null
  return category
}

// Verifies every id belongs to the user, then reassigns sortOrder 0..n-1 in
// array order — the "full reordered array" approach (plan-03 step 3), not
// single-item drag deltas.
export async function reorderCategories(userId: string, orderedIds: string[]): Promise<boolean> {
  const owned = await prisma.category.findMany({
    where: { userId, id: { in: orderedIds } },
    select: { id: true },
  })
  if (owned.length !== orderedIds.length) return false

  await prisma.$transaction(
    orderedIds.map((id, index) => prisma.category.update({ where: { id }, data: { sortOrder: index } })),
  )
  return true
}

export async function reorderCategoryDetails(
  userId: string,
  categoryId: string,
  orderedIds: string[],
): Promise<boolean> {
  const category = await getOwnedCategory(userId, categoryId)
  if (!category) return false

  const owned = await prisma.categoryDetail.findMany({
    where: { categoryId, id: { in: orderedIds } },
    select: { id: true },
  })
  if (owned.length !== orderedIds.length) return false

  await prisma.$transaction(
    orderedIds.map((id, index) => prisma.categoryDetail.update({ where: { id }, data: { sortOrder: index } })),
  )
  return true
}
