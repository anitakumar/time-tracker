'use client'

import { Bar } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend)

interface CategorySeries {
  label: string
  hoursByCategory: Record<string, number>
}

interface CategoryBarChartProps {
  categories: { id: string; label: string; color: string }[]
  // Single-window mode (plan-05): one bar per category.
  hoursByCategory?: Record<string, number>
  // Multi-window mode (plan-06): one stacked bar per series (e.g. per ISO
  // week), broken down by category within each bar. Pass exactly one of
  // `hoursByCategory` or `series`.
  series?: CategorySeries[]
}

export function CategoryBarChart({ categories, hoursByCategory, series }: CategoryBarChartProps) {
  if (series) return <StackedByCategoryChart categories={categories} series={series} />

  const rows = categories
    .map((c) => ({ ...c, hours: hoursByCategory?.[c.id] ?? 0 }))
    .filter((c) => c.hours > 0)
    .sort((a, b) => b.hours - a.hours)

  if (rows.length === 0) {
    return <p className="text-sm text-gray-500">No hours logged in this range.</p>
  }

  return (
    <Bar
      data={{
        labels: rows.map((r) => r.label),
        datasets: [
          {
            label: 'Hours',
            data: rows.map((r) => r.hours),
            backgroundColor: rows.map((r) => r.color),
          },
        ],
      }}
      options={{
        responsive: true,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true } },
      }}
    />
  )
}

function StackedByCategoryChart({
  categories,
  series,
}: {
  categories: { id: string; label: string; color: string }[]
  series: CategorySeries[]
}) {
  const activeCategoryIds = new Set<string>()
  for (const s of series) {
    for (const [id, hours] of Object.entries(s.hoursByCategory)) {
      if (hours > 0) activeCategoryIds.add(id)
    }
  }
  const rows = categories.filter((c) => activeCategoryIds.has(c.id))

  if (rows.length === 0) {
    return <p className="text-sm text-gray-500">No hours logged in this range.</p>
  }

  return (
    <Bar
      data={{
        labels: series.map((s) => s.label),
        datasets: rows.map((c) => ({
          label: c.label,
          backgroundColor: c.color,
          data: series.map((s) => s.hoursByCategory[c.id] ?? 0),
          stack: 'hours',
        })),
      }}
      options={{
        responsive: true,
        plugins: { legend: { position: 'bottom' as const } },
        scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true } },
      }}
    />
  )
}
