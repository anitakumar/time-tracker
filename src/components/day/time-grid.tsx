'use client'

import { useState } from 'react'
import { TIME_SLOTS } from '@/lib/hours'
import type { CategoryDTO } from '@/components/category-manager/types'
import { entryKey, EMPTY_TASK, type EntryMap, type TaskRow } from './grid-types'
import { TaskRowInput } from './task-row-input'

interface TimeGridProps {
  date: string
  entries: EntryMap
  categories: CategoryDTO[]
  onEntryChange: (slot: string, taskIndex: number, value: TaskRow) => void
}

function hasContent(row: TaskRow | undefined): boolean {
  return Boolean(row && (row.activity.trim() || row.categoryId))
}

function initialVisibleCount(entries: EntryMap, slot: string): 1 | 2 | 3 {
  if (hasContent(entries[entryKey(slot, 3)])) return 3
  if (hasContent(entries[entryKey(slot, 2)])) return 2
  return 1
}

export function TimeGrid({ date, entries, categories, onEntryChange }: TimeGridProps) {
  const [expanded, setExpanded] = useState<Record<string, 1 | 2 | 3>>(() =>
    Object.fromEntries(TIME_SLOTS.map((slot) => [slot, initialVisibleCount(entries, slot)])),
  )

  return (
    <div>
      <h3 className="mb-2 text-sm font-medium">Time grid</h3>
      <div className="flex flex-col">
        {TIME_SLOTS.map((slot) => {
          const visibleCount = expanded[slot] ?? 1
          return (
            <div key={slot} className="grid grid-cols-[56px_1fr] gap-2 border-b py-1">
              <span className="pt-1 text-xs text-gray-500">{slot}</span>
              <div className="flex flex-col gap-1">
                {Array.from({ length: visibleCount }, (_, i) => i + 1).map((taskIndex) => (
                  <TaskRowInput
                    key={taskIndex}
                    date={date}
                    slot={slot}
                    taskIndex={taskIndex}
                    value={entries[entryKey(slot, taskIndex)] ?? EMPTY_TASK}
                    categories={categories}
                    onChange={(value) => onEntryChange(slot, taskIndex, value)}
                  />
                ))}
                {visibleCount < 3 && (
                  <button
                    type="button"
                    onClick={() => setExpanded((prev) => ({ ...prev, [slot]: (visibleCount + 1) as 1 | 2 | 3 }))}
                    className="self-start text-xs text-blue-600 underline"
                  >
                    + split
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
