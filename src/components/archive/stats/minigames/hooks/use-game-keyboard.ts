'use client'

import type { KeyboardEvent } from 'react'
import { useCallback, useRef } from 'react'

type GameKeyboardOptions = {
  enabled: boolean
  onJumpStart: () => void
  onJumpEnd: () => void
}

type GameKeyboardHandlers = {
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void
  onKeyUp: (event: KeyboardEvent<HTMLElement>) => void
}

/**
 * Only Space is captured. Everything else keeps native behavior, including
 * Tab, Enter on buttons and Escape inside the native dialog.
 */
export function useGameKeyboard({
  enabled,
  onJumpStart,
  onJumpEnd,
}: GameKeyboardOptions): GameKeyboardHandlers {
  const enabledRef = useRef(enabled)
  const jumpStartRef = useRef(onJumpStart)
  const jumpEndRef = useRef(onJumpEnd)

  enabledRef.current = enabled
  jumpStartRef.current = onJumpStart
  jumpEndRef.current = onJumpEnd

  const onKeyDown = useCallback((event: KeyboardEvent<HTMLElement>) => {
    if (!enabledRef.current || event.code !== 'Space') return

    event.preventDefault()
    if (event.repeat) return
    jumpStartRef.current()
  }, [])

  const onKeyUp = useCallback((event: KeyboardEvent<HTMLElement>) => {
    if (event.code !== 'Space') return
    jumpEndRef.current()
  }, [])

  return { onKeyDown, onKeyUp }
}
