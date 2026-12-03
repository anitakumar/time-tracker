'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { todayLocalDateString } from '@/lib/date'

export default function RootRedirect() {
  const router = useRouter()

  useEffect(() => {
    router.replace(`/day/${todayLocalDateString()}`)
  }, [router])

  return null
}
