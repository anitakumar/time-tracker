import { auth } from '@/lib/auth'

// Standard pattern for every user-scoped API route/server action (spec-03
// through spec-06): never trust a client-supplied user id.
//
//   const userId = await getCurrentUserId()
//   if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
//   // ...filter/write every query with `userId`
export async function getCurrentUserId(): Promise<string | null> {
  const session = await auth()
  return session?.user?.id ?? null
}
