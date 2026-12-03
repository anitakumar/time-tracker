'use client'

import { useRouter } from 'next/navigation'
import { nextMonth, previousMonth, monthOf, todayLocalDateString } from '@/lib/date'

interface MonthNavProps {
  month: string
}

export function MonthNav({ month }: MonthNavProps) {
  const router = useRouter()

  function go(target: string) {
    router.push(`/summary/monthly/${target}`)
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={() => go(previousMonth(month))} aria-label="Previous month" className="rounded border px-2 py-1 text-sm">
        ←
      </button>
      <input
        type="month"
        value={month}
        onChange={(e) => e.target.value && go(e.target.value)}
        className="rounded border px-2 py-1 text-sm"
      />
      <button type="button" onClick={() => go(nextMonth(month))} aria-label="Next month" className="rounded border px-2 py-1 text-sm">
        →
      </button>
      <button type="button" onClick={() => go(monthOf(todayLocalDateString()))} className="text-sm underline">
        This month
      </button>
    </div>
  )
}
