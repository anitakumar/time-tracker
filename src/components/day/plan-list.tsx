import { NumberedListField } from './numbered-list-field'

interface PlanListProps {
  date: string
  initialValues: Record<number, string>
}

export function PlanList({ date, initialValues }: PlanListProps) {
  return <NumberedListField date={date} fieldName="plan" label="Plan for the day (top 10)" count={10} initialValues={initialValues} />
}
