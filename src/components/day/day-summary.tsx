import { getCategoryById } from '@/lib/category-utils'
import { totalHours } from '@/lib/hours'
import type { CategoryDTO } from '@/components/category-manager/types'

interface DaySummaryProps {
  hoursByCategory: Record<string, number>
  categories: CategoryDTO[]
}

export function DaySummary({ hoursByCategory, categories }: DaySummaryProps) {
  const entries = Object.entries(hoursByCategory)
    .filter(([, hours]) => hours > 0)
    .sort((a, b) => b[1] - a[1])
  const total = totalHours(hoursByCategory)
  const max = entries.length > 0 ? entries[0][1] : 0

  return (
    <div>
      <h3 className="mb-2 text-sm font-medium">Summary</h3>
      <p className="mb-3 text-sm">Total logged: {total.toFixed(2)}h</p>
      {entries.length === 0 && <p className="text-xs text-gray-400">Nothing logged yet.</p>}
      <ul className="flex flex-col gap-1">
        {entries.map(([categoryId, hours]) => {
          const category = getCategoryById(categories, categoryId)
          return (
            <li key={categoryId} className="flex items-center gap-2 text-xs">
              <span className="w-24 shrink-0 truncate">{category?.label ?? 'Unknown'}</span>
              <div className="h-3 flex-1 rounded bg-gray-100">
                <div
                  className="h-3 rounded"
                  style={{ width: `${max > 0 ? (hours / max) * 100 : 0}%`, backgroundColor: category?.color ?? '#999999' }}
                />
              </div>
              <span className="w-10 shrink-0 text-right">{hours.toFixed(2)}h</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
