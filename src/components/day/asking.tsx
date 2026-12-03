import { NumberedListField } from './numbered-list-field'

interface AskingProps {
  date: string
  initialValues: Record<number, string>
}

export function Asking({ date, initialValues }: AskingProps) {
  return <NumberedListField date={date} fieldName="ask" label="Asking" count={5} initialValues={initialValues} />
}
