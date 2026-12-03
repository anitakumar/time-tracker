import { slugify } from '@/lib/category-utils'

// PLACEHOLDER DATA — the original artifact's hardcoded `CATEGORIES` array
// (and its Skills Training list) isn't present in the specs (plan-03 step 1
// flags this explicitly). This is a reasonable drafted stand-in: ~38
// categories across common daily-planner groups, a "Skills Training"
// category (isTrainingCategory: true, per plan-05/06) with ~24 example
// skill tags, and a "Vision" category with the spec's named Health/Housing/
// Work sub-list. Review and replace with the real artifact data if/when
// it's available.

interface CategorySeedInput {
  label: string
  color: string
  isTrainingCategory?: boolean
  details?: string[]
}

const RAW_CATEGORIES: CategorySeedInput[] = [
  // Morning / self-care
  { label: 'Sleep', color: '#6366f1' },
  { label: 'Morning Routine', color: '#a5b4fc' },
  { label: 'Exercise', color: '#22c55e' },
  { label: 'Meditation', color: '#86efac' },
  { label: 'Hygiene', color: '#64748b' },
  // Meals
  { label: 'Breakfast', color: '#f97316' },
  { label: 'Lunch', color: '#fdba74' },
  { label: 'Dinner', color: '#ea580c' },
  { label: 'Snack', color: '#fcd34d' },
  // Logistics
  { label: 'Commute', color: '#78716c' },
  { label: 'Email', color: '#0ea5e9' },
  { label: 'Planning', color: '#7dd3fc' },
  // Core work
  { label: 'Deep Work', color: '#3b82f6' },
  { label: 'Coding', color: '#93c5fd' },
  { label: 'Debugging', color: '#1d4ed8' },
  { label: 'Code Review', color: '#60a5fa' },
  { label: 'Writing', color: '#8b5cf6' },
  { label: 'Research', color: '#c4b5fd' },
  { label: 'Design', color: '#a855f7' },
  { label: 'Client Work', color: '#d8b4fe' },
  // Meetings
  { label: 'Meetings', color: '#ef4444' },
  { label: '1:1s', color: '#fca5a5' },
  { label: 'Standup', color: '#f43f5e' },
  // Admin
  { label: 'Admin', color: '#71717a' },
  { label: 'Finance', color: '#14b8a6' },
  { label: 'Errands', color: '#5eead4' },
  // Skills training
  {
    label: 'Skills Training',
    color: '#eab308',
    isTrainingCategory: true,
    details: [
      'AWS',
      'Azure',
      'GCP',
      'Kubernetes',
      'Docker',
      'Terraform',
      'PyTorch',
      'TensorFlow',
      'Claude / LLM Engineering',
      'Python',
      'TypeScript',
      'React',
      'Next.js',
      'SQL',
      'FastAPI',
      'GraphQL',
      'System Design',
      'Data Structures & Algorithms',
      'Security',
      'CI/CD',
      'Testing',
      'Public Speaking',
      'Writing & Communication',
      'Leadership',
    ],
  },
  // Learning
  { label: 'Reading', color: '#84cc16' },
  { label: 'Course', color: '#bef264' },
  { label: 'Podcast', color: '#fde047' },
  { label: 'Networking', color: '#06b6d4' },
  // Personal / social
  { label: 'Family', color: '#ec4899' },
  { label: 'Friends', color: '#f9a8d4' },
  { label: 'Social Event', color: '#f0abfc' },
  { label: 'Hobby', color: '#d946ef' },
  { label: 'Chores', color: '#fde68a' },
  // Vision
  {
    label: 'Vision',
    color: '#10b981',
    details: ['Health', 'Housing', 'Work'],
  },
  // Rest
  { label: 'Downtime', color: '#67e8f9' },
]

export interface DefaultCategorySeed extends CategorySeedInput {
  key: string
}

export const DEFAULT_CATEGORIES: DefaultCategorySeed[] = RAW_CATEGORIES.map((category) => ({
  ...category,
  key: slugify(category.label),
}))
