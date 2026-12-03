export interface CategoryDetailDTO {
  id: string
  value: string
  sortOrder: number
  archived: boolean
}

export interface CategoryDTO {
  id: string
  key: string
  label: string
  color: string
  sortOrder: number
  archived: boolean
  isTrainingCategory: boolean
  details: CategoryDetailDTO[]
}
