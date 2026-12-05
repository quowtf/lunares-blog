'use client'

import { useEffect, useRef } from 'react'

type MinigameResultProps = {
  onReplay: () => void
}

export function MinigameResult({ onReplay }: MinigameResultProps) {
  const replayRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    replayRef.current?.focus({ preventScroll: true })
  }, [])

  return (
    <div className="flex h-full min-h-0 flex-col items-center justify-center gap-4 px-4 text-center">
      <p aria-live="polite" className="font-display text-xl tracking-tight" role="status">
        ¿Otra vuelta?
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          onClick={onReplay}
          ref={replayRef}
          type="button"
        >
          Jugar otra vez
        </button>
      </div>
    </div>
  )
}
