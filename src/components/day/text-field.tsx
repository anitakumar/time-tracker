'use client'

import { useState } from 'react'
import { useDebouncedSave } from '@/hooks/use-debounced-save'
import { apiFetch } from '@/lib/api-client'
import type { DayTextField } from '@/lib/day-fields'

interface TextFieldProps {
  date: string
  fieldName: DayTextField
  label: string
  initialValue: string
}

export function TextField({ date, fieldName, label, initialValue }: TextFieldProps) {
  const [value, setValue] = useState(initialValue)

  const { save } = useDebouncedSave<string>(async (v) => {
    await apiFetch('/api/day-text', { method: 'PUT', body: JSON.stringify({ date, fieldName, value: v }) })
  })

  return (
    <div>
      <label className="mb-1 block text-sm font-medium">{label}</label>
      <textarea
        value={value}
        onChange={(e) => {
          setValue(e.target.value)
          save(e.target.value)
        }}
        rows={3}
        className="w-full rounded border px-2 py-1 text-sm"
      />
    </div>
  )
}
