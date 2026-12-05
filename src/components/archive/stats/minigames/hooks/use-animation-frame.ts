'use client'

import { useEffect, useRef } from 'react'

/**
 * requestAnimationFrame loop with a clamped delta.
 * `active` false cancels the loop and resets the delta on resume.
 */
export function useAnimationFrame(callback: (dtMs: number) => void, active = true) {
  const callbackRef = useRef(callback)
  callbackRef.current = callback

  useEffect(() => {
    if (!active) return

    let frame = 0
    let last = performance.now()

    const tick = (now: number) => {
      const dt = Math.min(now - last, 50)
      last = now
      callbackRef.current(dt)
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [active])
}
