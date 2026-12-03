'use client'

import { useState } from 'react'
import { useDebouncedSave } from '@/hooks/use-debounced-save'
import { apiFetch } from '@/lib/api-client'
import type { DayListField } from '@/lib/day-fields'

interface NumberedListFieldProps {
  date: string
  fieldName: DayListField
  label: string
  count: number
  initialValues: Record<number, string>
}

export function NumberedListField({ date, fieldName, label, count, initialValues }: NumberedListFieldProps) {
  const [values, setValues] = useState<string[]>(() => Array.from({ length: count }, (_, i) => initialValues[i + 1] ?? ''))

  const { save } = useDebouncedSave<{ idx: number; value: string }>(async ({ idx, value }) => {
    await apiFetch('/api/day-lists', { method: 'PUT', body: JSON.stringify({ date, fieldName, idx, value }) })
  })

  function handleChange(index: number, value: string) {
    setValues((prev) => {
      const next = [...prev]
      next[index] = value
      return next
    })
    save({ idx: index + 1, value })
  }

  return (
    <div>
      <h3 className="mb-2 text-sm font-medium">{label}</h3>
      <ol className="flex flex-col gap-1">
        {values.map((value, i) => (
          <li key={i} className="flex items-center gap-2">
            <span className="w-5 shrink-0 text-xs text-gray-400">{i + 1}.</span>
            <input
              value={value}
              onChange={(e) => handleChange(i, e.target.value)}
              className="flex-1 rounded border px-2 py-1 text-sm"
            />
          </li>
        ))}
      </ol>
    </div>
  )
}
