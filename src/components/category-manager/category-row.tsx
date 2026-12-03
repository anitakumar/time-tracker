'use client'

import { useState } from 'react'
import type { CategoryDTO } from './types'

interface CategoryRowProps {
  category: CategoryDTO
  isFirst: boolean
  isLast: boolean
  onRename: (label: string) => void
  onRecolor: (color: string) => void
  onArchive: () => void
  onToggleTraining: (value: boolean) => void
  onMoveUp: () => void
  onMoveDown: () => void
  onAddDetail: (value: string) => void
  onRenameDetail: (detailId: string, value: string) => void
  onArchiveDetail: (detailId: string) => void
  onMoveDetailUp: (detailId: string) => void
  onMoveDetailDown: (detailId: string) => void
}

export function CategoryRow({
  category,
  isFirst,
  isLast,
  onRename,
  onRecolor,
  onArchive,
  onToggleTraining,
  onMoveUp,
  onMoveDown,
  onAddDetail,
  onRenameDetail,
  onArchiveDetail,
  onMoveDetailUp,
  onMoveDetailDown,
}: CategoryRowProps) {
  const [expanded, setExpanded] = useState(false)
  const [label, setLabel] = useState(category.label)
  const [newDetail, setNewDetail] = useState('')

  const activeDetails = category.details.filter((d) => !d.archived)
  const archivedDetails = category.details.filter((d) => d.archived)

  return (
    <li className="rounded border p-3">
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={category.color}
          onChange={(e) => onRecolor(e.target.value)}
          className="h-8 w-8 shrink-0 cursor-pointer rounded border"
          aria-label={`Color for ${category.label}`}
        />
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onBlur={() => label.trim() && label !== category.label && onRename(label.trim())}
          className="flex-1 rounded border px-2 py-1 text-sm"
        />
        <button type="button" onClick={onMoveUp} disabled={isFirst} className="text-xs disabled:opacity-30">
          ↑
        </button>
        <button type="button" onClick={onMoveDown} disabled={isLast} className="text-xs disabled:opacity-30">
          ↓
        </button>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="text-xs underline"
        >
          {expanded ? 'Hide sub-list' : 'Sub-list'}
        </button>
        <button type="button" onClick={onArchive} className="text-xs text-red-600 underline">
          Archive
        </button>
      </div>

      <label className="mt-2 flex items-center gap-1.5 text-xs text-gray-500">
        <input
          type="checkbox"
          checked={category.isTrainingCategory}
          onChange={(e) => onToggleTraining(e.target.checked)}
        />
        Training category (shown in weekly/monthly skills summary)
      </label>

      {expanded && (
        <div className="mt-3 border-t pt-3">
          <ul className="flex flex-col gap-1">
            {activeDetails.map((detail, index) => (
              <li key={detail.id} className="flex items-center gap-2">
                <input
                  defaultValue={detail.value}
                  onBlur={(e) => e.target.value.trim() && e.target.value !== detail.value && onRenameDetail(detail.id, e.target.value.trim())}
                  className="flex-1 rounded border px-2 py-1 text-xs"
                />
                <button
                  type="button"
                  onClick={() => onMoveDetailUp(detail.id)}
                  disabled={index === 0}
                  className="text-xs disabled:opacity-30"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => onMoveDetailDown(detail.id)}
                  disabled={index === activeDetails.length - 1}
                  className="text-xs disabled:opacity-30"
                >
                  ↓
                </button>
                <button type="button" onClick={() => onArchiveDetail(detail.id)} className="text-xs text-red-600 underline">
                  Archive
                </button>
              </li>
            ))}
          </ul>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!newDetail.trim()) return
              onAddDetail(newDetail.trim())
              setNewDetail('')
            }}
            className="mt-2 flex gap-2"
          >
            <input
              value={newDetail}
              onChange={(e) => setNewDetail(e.target.value)}
              placeholder="Add sub-list item"
              className="flex-1 rounded border px-2 py-1 text-xs"
            />
            <button type="submit" className="rounded border px-2 py-1 text-xs">
              Add
            </button>
          </form>

          {archivedDetails.length > 0 && (
            <div className="mt-2 text-xs text-gray-400">
              Archived: {archivedDetails.map((d) => d.value).join(', ')}
            </div>
          )}
        </div>
      )}
    </li>
  )
}
