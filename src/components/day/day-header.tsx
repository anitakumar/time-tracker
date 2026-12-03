'use client'

import { useRouter } from 'next/navigation'
import { addDays, todayLocalDateString } from '@/lib/date'
import { apiFetch } from '@/lib/api-client'
import { getCategoryById } from '@/lib/category-utils'
import { totalHours } from '@/lib/hours'
import type { CategoryDTO } from '@/components/category-manager/types'

interface DayHeaderProps {
  date: string
  hoursByCategory: Record<string, number>
  categories: CategoryDTO[]
  onCleared: () => void
}

export function DayHeader({ date, hoursByCategory, categories, onCleared }: DayHeaderProps) {
  const router = useRouter()

  function go(newDate: string) {
    router.push(`/day/${newDate}`)
  }

  async function copyPreviousDay() {
    await apiFetch('/api/day-entries/copy', { method: 'POST', body: JSON.stringify({ date }) })
    // Local grid state was built from initial server props — force a full
    // reload rather than trying to reconcile client state with the copy.
    window.location.reload()
  }

  async function clearDay() {
    if (!window.confirm('Clear all grid and journaling entries for this day? Month goals are unaffected.')) return
    await apiFetch(`/api/day/${date}`, { method: 'DELETE' })
    onCleared()
    window.location.reload()
  }

  function copySummary() {
    const lines = Object.entries(hoursByCategory)
      .filter(([, hours]) => hours > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([categoryId, hours]) => `${getCategoryById(categories, categoryId)?.label ?? 'Unknown'}: ${hours.toFixed(2)}h`)

    const text = [`Summary for ${date}`, `Total: ${totalHours(hoursByCategory).toFixed(2)}h`, ...lines].join('\n')
    navigator.clipboard.writeText(text)
  }

  return (
    <div className="flex flex-wrap items-center gap-2 border-b pb-3">
      <button type="button" onClick={() => go(addDays(date, -1))} aria-label="Previous day" className="rounded border px-2 py-1 text-sm">
        ←
      </button>
      <input
        type="date"
        value={date}
        onChange={(e) => e.target.value && go(e.target.value)}
        className="rounded border px-2 py-1 text-sm"
      />
      <button type="button" onClick={() => go(addDays(date, 1))} aria-label="Next day" className="rounded border px-2 py-1 text-sm">
        →
      </button>
      <button type="button" onClick={() => go(todayLocalDateString())} className="text-sm underline">
        Today
      </button>
      <div className="ml-auto flex flex-wrap gap-3 text-sm">
        <button type="button" onClick={copyPreviousDay} className="underline">
          Copy previous day
        </button>
        <button type="button" onClick={clearDay} className="text-red-600 underline">
          Clear day
        </button>
        <button type="button" onClick={copySummary} className="underline">
          Copy summary
        </button>
      </div>
    </div>
  )
}
