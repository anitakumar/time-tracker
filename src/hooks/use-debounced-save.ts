'use client'

import { useCallback, useEffect, useRef } from 'react'

// `save` debounces (500ms, for text inputs while typing); `saveNow` fires
// immediately (for dropdowns/toggles, where there's no "typing" to debounce).
export function useDebouncedSave<T>(saveFn: (value: T) => Promise<unknown>, delayMs = 500) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const saveFnRef = useRef(saveFn)

  useEffect(() => {
    saveFnRef.current = saveFn
  })

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const save = useCallback(
    (value: T) => {
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => {
        saveFnRef.current(value)
      }, delayMs)
    },
    [delayMs],
  )

  const saveNow = useCallback((value: T) => {
    if (timerRef.current) clearTimeout(timerRef.current)
    saveFnRef.current(value)
  }, [])

  return { save, saveNow }
}
