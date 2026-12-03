export const DAY_LIST_FIELDS = ['plan', 'gratitude', 'proud', 'ask'] as const
export type DayListField = (typeof DAY_LIST_FIELDS)[number]

export const DAY_TEXT_FIELDS = ['listen', 'progress', 'improve', 'affirmations'] as const
export type DayTextField = (typeof DAY_TEXT_FIELDS)[number]

export const DAY_FOOD_FIELDS = ['breakfast', 'lunch', 'dinner', 'snack1', 'snack2', 'snack3', 'water'] as const
export type DayFoodField = (typeof DAY_FOOD_FIELDS)[number]

export function isOneOf<T extends string>(list: readonly T[], value: unknown): value is T {
  return typeof value === 'string' && (list as readonly string[]).includes(value)
}
