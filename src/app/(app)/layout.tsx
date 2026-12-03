import { redirect } from 'next/navigation'
import Link from 'next/link'
import { auth, signOut } from '@/lib/auth'
import { ManageCategoriesButton } from '@/components/category-manager'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session?.user) redirect('/login')

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b px-6 py-3">
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">{session.user.name ?? session.user.email}</span>
          <nav className="flex items-center gap-3 text-sm">
            <Link href="/" className="underline">
              Day
            </Link>
            <Link href="/summary/weekly" className="underline">
              Weekly Summary
            </Link>
            <Link href="/summary/monthly" className="underline">
              Monthly Summary
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <ManageCategoriesButton />
          <form
            action={async () => {
              'use server'
              await signOut({ redirectTo: '/login' })
            }}
          >
            <button type="submit" className="text-sm underline">
              Log out
            </button>
          </form>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  )
}
