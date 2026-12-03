'use client'

import { useState } from 'react'
import { useDebouncedSave } from '@/hooks/use-debounced-save'
import { apiFetch } from '@/lib/api-client'

interface MonthGoal {
  idx: number
  value: string
  done: boolean
}

interface GoalsOfMonthProps {
  month: string
  initialGoals: MonthGoal[]
}

// Shared across every day in the month — writes go through /api/month-goals
// (keyed by userId+month), never the date-scoped save path (spec-04).
export function GoalsOfMonth({ month, initialGoals }: GoalsOfMonthProps) {
  const count = Math.max(10, initialGoals.length)
  const [goals, setGoals] = useState<MonthGoal[]>(() => {
    const byIdx = new Map(initialGoals.map((g) => [g.idx, g]))
    return Array.from({ length: count }, (_, i) => byIdx.get(i + 1) ?? { idx: i + 1, value: '', done: false })
  })

  const { save } = useDebouncedSave<MonthGoal>(async (goal) => {
    await apiFetch('/api/month-goals', {
      method: 'PUT',
      body: JSON.stringify({ month, idx: goal.idx, value: goal.value, done: goal.done }),
    })
  })

  function updateGoal(idx: number, updated: MonthGoal) {
    setGoals((prev) => prev.map((g) => (g.idx === idx ? updated : g)))
    save(updated)
  }

  return (
    <div>
      <h3 className="mb-2 text-sm font-medium">Goals of the month</h3>
      <ul className="flex flex-col gap-1">
        {goals.map((g) => (
          <li key={g.idx} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={g.done}
              onChange={(e) => updateGoal(g.idx, { ...g, done: e.target.checked })}
            />
            <input
              value={g.value}
              onChange={(e) => updateGoal(g.idx, { ...g, value: e.target.value })}
              className="flex-1 rounded border px-2 py-1 text-sm"
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
