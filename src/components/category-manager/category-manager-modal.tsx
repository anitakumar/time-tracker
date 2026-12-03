'use client'

import { useEffect, useState } from 'react'
import type { CategoryDTO } from './types'
import { CategoryRow } from './category-row'

interface CategoryManagerModalProps {
  open: boolean
  onClose: () => void
}

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new Error(body?.error ?? `Request to ${url} failed`)
  }
  return res.json()
}

export function CategoryManagerModal({ open, onClose }: CategoryManagerModalProps) {
  const [categories, setCategories] = useState<CategoryDTO[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [newLabel, setNewLabel] = useState('')
  const [newColor, setNewColor] = useState('#3b82f6')

  useEffect(() => {
    if (!open) return
    let cancelled = false
    api<CategoryDTO[]>('/api/categories')
      .then((data) => {
        if (cancelled) return
        setCategories(data)
        setError(null)
      })
      .catch((e) => {
        if (!cancelled) setError(e.message)
      })
    return () => {
      cancelled = true
    }
  }, [open])

  if (!open) return null

  const active = (categories ?? []).filter((c) => !c.archived).sort((a, b) => a.sortOrder - b.sortOrder)
  const archived = (categories ?? []).filter((c) => c.archived)

  function refresh() {
    api<CategoryDTO[]>('/api/categories').then(setCategories).catch((e) => setError(e.message))
  }

  function handleError(e: unknown) {
    setError(e instanceof Error ? e.message : 'Something went wrong.')
  }

  async function addCategory(e: React.FormEvent) {
    e.preventDefault()
    if (!newLabel.trim()) return
    try {
      await api('/api/categories', { method: 'POST', body: JSON.stringify({ label: newLabel.trim(), color: newColor }) })
      setNewLabel('')
      refresh()
    } catch (e) {
      handleError(e)
    }
  }

  async function moveCategory(id: string, direction: -1 | 1) {
    const index = active.findIndex((c) => c.id === id)
    const target = index + direction
    if (target < 0 || target >= active.length) return

    const reordered = [...active]
    ;[reordered[index], reordered[target]] = [reordered[target], reordered[index]]

    try {
      await api('/api/categories', { method: 'PATCH', body: JSON.stringify({ orderedIds: reordered.map((c) => c.id) }) })
      refresh()
    } catch (e) {
      handleError(e)
    }
  }

  async function moveDetail(categoryId: string, detailId: string, direction: -1 | 1) {
    const category = active.find((c) => c.id === categoryId)
    if (!category) return
    const activeDetails = category.details.filter((d) => !d.archived).sort((a, b) => a.sortOrder - b.sortOrder)
    const index = activeDetails.findIndex((d) => d.id === detailId)
    const target = index + direction
    if (target < 0 || target >= activeDetails.length) return

    const reordered = [...activeDetails]
    ;[reordered[index], reordered[target]] = [reordered[target], reordered[index]]

    try {
      await api(`/api/categories/${categoryId}/details`, {
        method: 'PATCH',
        body: JSON.stringify({ orderedIds: reordered.map((d) => d.id) }),
      })
      refresh()
    } catch (e) {
      handleError(e)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="flex max-h-[85vh] w-full max-w-lg flex-col rounded-lg bg-white p-4 shadow-lg">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Manage categories</h2>
          <button type="button" onClick={onClose} className="text-sm underline">
            Close
          </button>
        </div>

        {error && <p className="mb-2 text-sm text-red-600">{error}</p>}
        {!categories && !error && <p className="text-sm text-gray-500">Loading…</p>}

        <div className="flex-1 overflow-y-auto">
          <ul className="flex flex-col gap-2">
            {active.map((category, index) => (
              <CategoryRow
                key={category.id}
                category={category}
                isFirst={index === 0}
                isLast={index === active.length - 1}
                onRename={async (label) => {
                  try {
                    await api(`/api/categories/${category.id}`, { method: 'PATCH', body: JSON.stringify({ label }) })
                    refresh()
                  } catch (e) {
                    handleError(e)
                  }
                }}
                onRecolor={async (color) => {
                  try {
                    await api(`/api/categories/${category.id}`, { method: 'PATCH', body: JSON.stringify({ color }) })
                    refresh()
                  } catch (e) {
                    handleError(e)
                  }
                }}
                onArchive={async () => {
                  try {
                    await api(`/api/categories/${category.id}`, { method: 'PATCH', body: JSON.stringify({ archived: true }) })
                    refresh()
                  } catch (e) {
                    handleError(e)
                  }
                }}
                onToggleTraining={async (value) => {
                  try {
                    await api(`/api/categories/${category.id}`, { method: 'PATCH', body: JSON.stringify({ isTrainingCategory: value }) })
                    refresh()
                  } catch (e) {
                    handleError(e)
                  }
                }}
                onMoveUp={() => moveCategory(category.id, -1)}
                onMoveDown={() => moveCategory(category.id, 1)}
                onAddDetail={async (value) => {
                  try {
                    await api(`/api/categories/${category.id}/details`, { method: 'POST', body: JSON.stringify({ value }) })
                    refresh()
                  } catch (e) {
                    handleError(e)
                  }
                }}
                onRenameDetail={async (detailId, value) => {
                  try {
                    await api(`/api/categories/${category.id}/details/${detailId}`, {
                      method: 'PATCH',
                      body: JSON.stringify({ value }),
                    })
                    refresh()
                  } catch (e) {
                    handleError(e)
                  }
                }}
                onArchiveDetail={async (detailId) => {
                  try {
                    await api(`/api/categories/${category.id}/details/${detailId}`, {
                      method: 'PATCH',
                      body: JSON.stringify({ archived: true }),
                    })
                    refresh()
                  } catch (e) {
                    handleError(e)
                  }
                }}
                onMoveDetailUp={(detailId) => moveDetail(category.id, detailId, -1)}
                onMoveDetailDown={(detailId) => moveDetail(category.id, detailId, 1)}
              />
            ))}
          </ul>

          <form onSubmit={addCategory} className="mt-4 flex items-center gap-2">
            <input
              type="color"
              value={newColor}
              onChange={(e) => setNewColor(e.target.value)}
              className="h-8 w-8 shrink-0 cursor-pointer rounded border"
              aria-label="New category color"
            />
            <input
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="Add category"
              className="flex-1 rounded border px-2 py-1 text-sm"
            />
            <button type="submit" className="rounded bg-black px-3 py-1 text-sm text-white">
              Add
            </button>
          </form>

          {archived.length > 0 && (
            <div className="mt-4 border-t pt-3">
              <h3 className="mb-2 text-sm font-medium text-gray-500">Archived</h3>
              <ul className="flex flex-col gap-1">
                {archived.map((category) => (
                  <li key={category.id} className="flex items-center gap-2 text-sm text-gray-400">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: category.color }} />
                    {category.label}
                    <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs">Archived</span>
                  </li>
                ))}
              </ul>
              {/* Open question (plan-03 step 4): no re-activate control in v1 — confirm whether that's needed. */}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
