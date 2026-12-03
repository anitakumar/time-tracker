export interface WeekTotalRow {
  weekStart: string
  total: number
}

// One row per ISO week overlapping the selected month (plan-06 step 4) —
// includes weeks with zero hours so the table always spans the full month.
export function WeekTotalsTable({ rows }: { rows: WeekTotalRow[] }) {
  if (rows.length === 0) {
    return <p className="text-sm text-gray-500">No data for this month.</p>
  }

  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b text-left">
          <th className="py-1 font-medium text-gray-600">Week of</th>
          <th className="py-1 text-right font-medium text-gray-600">Hours</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.weekStart} className="border-b last:border-0">
            <td className="py-1">{row.weekStart}</td>
            <td className="py-1 text-right">{row.total.toFixed(2)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
