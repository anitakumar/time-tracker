'use client'

import { useDebouncedSave } from '@/hooks/use-debounced-save'
import { apiFetch } from '@/lib/api-client'
import type { CategoryDTO } from '@/components/category-manager/types'
import type { TaskRow } from './grid-types'

interface TaskRowInputProps {
  date: string
  slot: string
  taskIndex: number
  value: TaskRow
  categories: CategoryDTO[]
  onChange: (value: TaskRow) => void
}

export function TaskRowInput({ date, slot, taskIndex, value, categories, onChange }: TaskRowInputProps) {
  const { save, saveNow } = useDebouncedSave<TaskRow>(async (v) => {
    await apiFetch('/api/day-entries', {
      method: 'PUT',
      body: JSON.stringify({ date, slot, taskIndex, activity: v.activity, categoryId: v.categoryId, detailId: v.detailId }),
    })
  })

  const activeCategories = categories.filter((c) => !c.archived)
  const selectedCategory = categories.find((c) => c.id === value.categoryId)
  const detailOptions = selectedCategory?.details.filter((d) => !d.archived) ?? []

  return (
    <div className="flex items-center gap-1">
      <input
        value={value.activity}
        onChange={(e) => {
          const next = { ...value, activity: e.target.value }
          onChange(next)
          save(next)
        }}
        placeholder="Activity"
        className="w-32 rounded border px-1 py-0.5 text-xs"
      />
      <select
        value={value.categoryId ?? ''}
        onChange={(e) => {
          // Category change clears detailId — spec requirement, enforced
          // here (not just via the disabled state below).
          const categoryId = e.target.value || null
          const next = { ...value, categoryId, detailId: null }
          onChange(next)
          saveNow(next)
        }}
        className="rounded border px-1 py-0.5 text-xs"
      >
        <option value="">—</option>
        {selectedCategory?.archived && (
          <option value={selectedCategory.id} disabled>
            {selectedCategory.label} (archived)
          </option>
        )}
        {activeCategories.map((c) => (
          <option key={c.id} value={c.id} style={{ color: c.color }}>
            {c.label}
          </option>
        ))}
      </select>
      <select
        value={value.detailId ?? ''}
        disabled={detailOptions.length === 0}
        onChange={(e) => {
          const next = { ...value, detailId: e.target.value || null }
          onChange(next)
          saveNow(next)
        }}
        className="rounded border px-1 py-0.5 text-xs disabled:opacity-40"
      >
        <option value="">—</option>
        {detailOptions.map((d) => (
          <option key={d.id} value={d.id}>
            {d.value}
          </option>
        ))}
      </select>
    </div>
  )
}
