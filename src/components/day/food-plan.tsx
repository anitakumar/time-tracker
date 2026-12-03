'use client'

import { useState } from 'react'
import { useDebouncedSave } from '@/hooks/use-debounced-save'
import { apiFetch } from '@/lib/api-client'
import type { DayFoodField } from '@/lib/day-fields'

const FOOD_FIELDS: Array<{ key: DayFoodField; label: string }> = [
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'dinner', label: 'Dinner' },
  { key: 'snack1', label: 'Snack 1' },
  { key: 'snack2', label: 'Snack 2' },
  { key: 'snack3', label: 'Snack 3' },
  { key: 'water', label: 'Water' },
]

interface FoodPlanProps {
  date: string
  initialFood: Partial<Record<DayFoodField, string | null>>
}

export function FoodPlan({ date, initialFood }: FoodPlanProps) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-medium">Food plan</h3>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {FOOD_FIELDS.map(({ key, label }) => (
          <FoodInput key={key} date={date} field={key} label={label} initialValue={initialFood[key] ?? ''} />
        ))}
      </div>
    </div>
  )
}

function FoodInput({ date, field, label, initialValue }: { date: string; field: DayFoodField; label: string; initialValue: string }) {
  const [value, setValue] = useState(initialValue)

  const { save } = useDebouncedSave<string>(async (v) => {
    await apiFetch('/api/day-food', { method: 'PUT', body: JSON.stringify({ date, field, value: v }) })
  })

  return (
    <label className="flex flex-col gap-1 text-xs">
      {label}
      <input
        value={value}
        onChange={(e) => {
          setValue(e.target.value)
          save(e.target.value)
        }}
        className="rounded border px-2 py-1 text-sm"
      />
    </label>
  )
}
