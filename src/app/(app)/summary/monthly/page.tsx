'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { monthOf, todayLocalDateString } from '@/lib/date'

export default function MonthlySummaryRedirect() {
  const router = useRouter()

  useEffect(() => {
    router.replace(`/summary/monthly/${monthOf(todayLocalDateString())}`)
  }, [router])

  return null
}
