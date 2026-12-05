'use client'

import { useEffect, useState } from 'react'

/** Tracks page visibility. Used to pause games without timers. */
export function usePageVisibility(): boolean {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const onChange = () => setVisible(!document.hidden)
    onChange()
    document.addEventListener('visibilitychange', onChange)
    return () => document.removeEventListener('visibilitychange', onChange)
  }, [])

  return visible
}
