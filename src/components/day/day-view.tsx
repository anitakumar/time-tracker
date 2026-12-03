'use client'

import { useMemo, useState } from 'react'
import { aggregateHoursByGroup } from '@/lib/hours'
import type { DayFoodField } from '@/lib/day-fields'
import type { CategoryDTO } from '@/components/category-manager/types'
import { entryKey, type EntryMap, type TaskRow } from './grid-types'
import { DayHeader } from './day-header'
import { TimeGrid } from './time-grid'
import { DaySummary } from './day-summary'
import { GoalsOfMonth } from './goals-of-month'
import { PlanList } from './plan-list'
import { FoodPlan } from './food-plan'
import { GratitudeProud } from './gratitude-proud'
import { Asking } from './asking'
import { ListenProgressImprove } from './listen-progress-improve'
import { Affirmations } from './affirmations'

interface RawEntry {
  slot: string
  taskIndex: number
  activity: string | null
  categoryId: string | null
  detailId: string | null
}

interface RawList {
  fieldName: string
  idx: number
  value: string | null
}

interface RawText {
  fieldName: string
  value: string | null
}

interface MonthGoal {
  idx: number
  value: string
  done: boolean
}

interface DayViewProps {
  date: string
  month: string
  categories: CategoryDTO[]
  initialEntries: RawEntry[]
  initialLists: RawList[]
  initialTexts: RawText[]
  initialFood: Partial<Record<DayFoodField, string | null>>
  initialMonthGoals: MonthGoal[]
}

function buildInitialEntries(rawEntries: RawEntry[]): EntryMap {
  const map: EntryMap = {}
  for (const e of rawEntries) {
    map[entryKey(e.slot, e.taskIndex)] = { activity: e.activity ?? '', categoryId: e.categoryId, detailId: e.detailId }
  }
  return map
}

function listByIdx(lists: RawList[], fieldName: string): Record<number, string> {
  return Object.fromEntries(lists.filter((l) => l.fieldName === fieldName).map((l) => [l.idx, l.value ?? '']))
}

function textByFieldName(texts: RawText[], fieldName: string): string {
  return texts.find((t) => t.fieldName === fieldName)?.value ?? ''
}

export function DayView({
  date,
  month,
  categories,
  initialEntries,
  initialLists,
  initialTexts,
  initialFood,
  initialMonthGoals,
}: DayViewProps) {
  const [entries, setEntries] = useState<EntryMap>(() => buildInitialEntries(initialEntries))

  function updateEntry(slot: string, taskIndex: number, value: TaskRow) {
    setEntries((prev) => ({ ...prev, [entryKey(slot, taskIndex)]: value }))
  }

  const hoursByCategory = useMemo(() => {
    const list = Object.entries(entries).map(([key, row]) => ({ slot: key.split('|')[0], categoryId: row.categoryId }))
    return aggregateHoursByGroup(list, (e) => e.slot)
  }, [entries])

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 p-4">
      <DayHeader date={date} hoursByCategory={hoursByCategory} categories={categories} onCleared={() => setEntries({})} />

      <GoalsOfMonth month={month} initialGoals={initialMonthGoals} />
      <PlanList date={date} initialValues={listByIdx(initialLists, 'plan')} />
      <FoodPlan date={date} initialFood={initialFood} />
      <GratitudeProud
        date={date}
        initialGratitude={listByIdx(initialLists, 'gratitude')}
        initialProud={listByIdx(initialLists, 'proud')}
      />
      <Asking date={date} initialValues={listByIdx(initialLists, 'ask')} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <TimeGrid date={date} entries={entries} categories={categories} onEntryChange={updateEntry} />
        <DaySummary hoursByCategory={hoursByCategory} categories={categories} />
      </div>

      <ListenProgressImprove
        date={date}
        initialListen={textByFieldName(initialTexts, 'listen')}
        initialProgress={textByFieldName(initialTexts, 'progress')}
        initialImprove={textByFieldName(initialTexts, 'improve')}
      />
      <Affirmations date={date} initialValue={textByFieldName(initialTexts, 'affirmations')} />
    </div>
  )
}
