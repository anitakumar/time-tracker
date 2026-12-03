import { NumberedListField } from './numbered-list-field'

interface GratitudeProudProps {
  date: string
  initialGratitude: Record<number, string>
  initialProud: Record<number, string>
}

// Placeholder list length — spec doesn't give an explicit count for these
// (unlike Plan's "top 10"); 5 is a reasonable default.
export function GratitudeProud({ date, initialGratitude, initialProud }: GratitudeProudProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <NumberedListField date={date} fieldName="gratitude" label="Gratitude" count={5} initialValues={initialGratitude} />
      <NumberedListField date={date} fieldName="proud" label="Proud of" count={5} initialValues={initialProud} />
    </div>
  )
}
