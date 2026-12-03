'use client'

import { useState } from 'react'
import { CategoryManagerModal } from './category-manager-modal'

// Self-contained trigger + modal, ready to drop into plan-04's day-view
// shell as-is (or plan-04 can render <CategoryManagerModal> directly with
// its own open state if it needs the link to live elsewhere).
export function ManageCategoriesButton() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="text-sm underline">
        Manage categories
      </button>
      <CategoryManagerModal open={open} onClose={() => setOpen(false)} />
    </>
  )
}
