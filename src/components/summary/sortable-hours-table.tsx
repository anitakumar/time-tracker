'use client'

import { useState } from 'react'

export interface HoursTableRow {
  id: string
  label: string
  hours: number
}

interface SortableHoursTableProps {
  rows: HoursTableRow[]
  emptyLabel?: string
}

// Reused as-is by plan-06 (monthly summary).
export function SortableHoursTable({ rows, emptyLabel }: SortableHoursTableProps) {
  const [ascending, setAscending] = useState(false)

  if (rows.length === 0) {
    return <p className="text-sm text-gray-500">{emptyLabel ?? 'No hours logged in this range.'}</p>
  }

  const sorted = [...rows].sort((a, b) => (ascending ? a.hours - b.hours : b.hours - a.hours))

  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b text-left">
          <th className="py-1 font-medium text-gray-600">Item</th>
          <th className="py-1 text-right">
            <button
              type="button"
              onClick={() => setAscending((v) => !v)}
              className="font-medium text-gray-600 underline"
            >
              Hours {ascending ? '↑' : '↓'}
            </button>
          </th>
        </tr>
      </thead>
      <tbody>
        {sorted.map((row) => (
          <tr key={row.id} className="border-b last:border-0">
            <td className="py-1">{row.label}</td>
            <td className="py-1 text-right">{row.hours.toFixed(2)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
