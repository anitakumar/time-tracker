import { TextField } from './text-field'

interface AffirmationsProps {
  date: string
  initialValue: string
}

export function Affirmations({ date, initialValue }: AffirmationsProps) {
  return <TextField date={date} fieldName="affirmations" label="Affirmations" initialValue={initialValue} />
}
