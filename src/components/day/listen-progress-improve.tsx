import { TextField } from './text-field'

interface ListenProgressImproveProps {
  date: string
  initialListen: string
  initialProgress: string
  initialImprove: string
}

export function ListenProgressImprove({ date, initialListen, initialProgress, initialImprove }: ListenProgressImproveProps) {
  return (
    <div className="flex flex-col gap-4">
      <TextField date={date} fieldName="listen" label="Listen" initialValue={initialListen} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField date={date} fieldName="progress" label="Progress on personal boundaries" initialValue={initialProgress} />
        <TextField date={date} fieldName="improve" label="What could I do better" initialValue={initialImprove} />
      </div>
    </div>
  )
}
