'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import type { StatTone } from '../types'
import { useReducedMotion } from './hooks/use-reduced-motion'
import { MinigameErrorBoundary, MinigameErrorState } from './minigame-error-boundary'
import { MinigameResult } from './minigame-result'
import { loadMinigame } from './registry'
import type { MinigameComponent, MinigameId } from './types'

type MinigameDialogProps = {
  minigameId: MinigameId
  title: string
  tone: StatTone
  onClose: () => void
}

type Phase = 'loading' | 'playing' | 'result' | 'error'

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M6 6l12 12M18 6L6 18"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.5"
      />
    </svg>
  )
}

export default function MinigameDialog({
  minigameId,
  title,
  tone,
  onClose,
}: MinigameDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const [phase, setPhase] = useState<Phase>('loading')
  const [game, setGame] = useState<MinigameComponent | null>(null)
  const [runId, setRunId] = useState(0)
  const [reloadToken, setReloadToken] = useState(0)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    const root = document.documentElement
    const previousBodyOverflow = document.body.style.overflow
    const previousRootOverflow = root.style.overflow

    if (!dialog.open) dialog.showModal()
    document.body.style.overflow = 'hidden'
    root.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousBodyOverflow
      root.style.overflow = previousRootOverflow
      previouslyFocused?.focus?.({ preventScroll: true })
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    setPhase('loading')
    setGame(null)

    loadMinigame(minigameId)
      .then((module) => {
        if (cancelled) return
        setGame(() => module.default)
        setPhase('playing')
      })
      .catch(() => {
        if (!cancelled) setPhase('error')
      })

    return () => {
      cancelled = true
    }
  }, [minigameId, reloadToken])

  function retryLoad() {
    setReloadToken((value) => value + 1)
  }

  function retryRuntime() {
    setRunId((value) => value + 1)
    setPhase('playing')
  }

  function replay() {
    setRunId((value) => value + 1)
    setPhase('playing')
  }

  const Game = game

  return createPortal(
    <dialog
      aria-label={title}
      className="minigame-dialog fixed m-0 h-auto max-h-none w-auto max-w-none overflow-hidden rounded-[1.1rem] border border-border bg-background p-0 text-foreground shadow-2xl sm:rounded-[1.4rem]"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      ref={dialogRef}
      style={{
        inset:
          'max(1rem, env(safe-area-inset-top)) max(1rem, env(safe-area-inset-right)) max(1rem, env(safe-area-inset-bottom)) max(1rem, env(safe-area-inset-left))',
      }}
      tabIndex={-1}
    >
      <div className="relative h-full min-h-0 bg-background">
        <button
          aria-label="Cerrar juego"
          className="absolute right-3 top-3 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full bg-background/70 text-muted-foreground backdrop-blur transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onClick={onClose}
          type="button"
        >
          <CloseIcon className="h-5 w-5" />
        </button>

        {phase === 'loading' ? (
          <div className="flex h-full min-h-0 items-center justify-center">
            <span className="h-1.5 w-32 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
            <span className="sr-only">Cargando juego</span>
          </div>
        ) : null}

        {phase === 'error' ? (
          <MinigameErrorState onClose={onClose} onRetry={retryLoad} />
        ) : null}

        {phase === 'result' ? <MinigameResult onReplay={replay} /> : null}

        {phase === 'playing' && Game ? (
          <MinigameErrorBoundary
            key={`${minigameId}-${runId}`}
            onClose={onClose}
            onRetry={retryRuntime}
          >
            <Game
              key={runId}
              onExit={onClose}
              onFinish={() => setPhase('result')}
              reducedMotion={reducedMotion}
              tone={tone}
            />
          </MinigameErrorBoundary>
        ) : null}
      </div>
    </dialog>,
    document.body,
  )
}
