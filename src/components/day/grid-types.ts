export interface TaskRow {
  activity: string
  categoryId: string | null
  detailId: string | null
}

export type EntryMap = Record<string, TaskRow>

export function entryKey(slot: string, taskIndex: number): string {
  return `${slot}|${taskIndex}`
}

export const EMPTY_TASK: TaskRow = { activity: '', categoryId: null, detailId: null }
