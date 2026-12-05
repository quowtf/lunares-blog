'use client'

import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'

import { useAnimationFrame } from '../../hooks/use-animation-frame'
import { useGameKeyboard } from '../../hooks/use-game-keyboard'
import { usePageVisibility } from '../../hooks/use-page-visibility'
import type { MinigameProps } from '../../types'
import { RUNNER_CONFIG } from './config'
import { createRunnerState, stepRunner } from './engine'
import { RunnerScene } from './runner-scene'
import type { Platform, RunnerInput, RunnerSceneHandle, RunnerState, RunnerVariant } from './types'

type RunnerGameProps = MinigameProps & {
  variant: RunnerVariant
}

export function RunnerGame({ onFinish, tone, reducedMotion, variant }: RunnerGameProps) {
  const config = useMemo(() => ({ ...RUNNER_CONFIG, ...variant.config }), [variant.config])

  const [initialState] = useState(() => createRunnerState(Date.now(), config))
  const stateRef = useRef<RunnerState>(initialState)

  const inputRef = useRef<RunnerInput>({ jumpQueued: false, jumpHeld: false })
  const sceneRef = useRef<RunnerSceneHandle | null>(null)
  const sectionRef = useRef<HTMLElement | null>(null)
  const finishedRef = useRef(false)
  const finishTimerRef = useRef<number | null>(null)
  const onFinishRef = useRef(onFinish)
  onFinishRef.current = onFinish

  const [platforms, setPlatforms] = useState<Platform[]>(() => [...initialState.platforms])
  const [status, setStatus] = useState<'playing' | 'finished'>('playing')
  const [paused, setPaused] = useState(false)
  const visible = usePageVisibility()

  useEffect(() => {
    if (!visible) setPaused(true)
  }, [visible])

  useEffect(() => {
    if (!paused) return
    inputRef.current.jumpQueued = false
    inputRef.current.jumpHeld = false
  }, [paused])

  useEffect(() => {
    sectionRef.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    const releaseJump = () => {
      inputRef.current.jumpHeld = false
    }
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code === 'Space') releaseJump()
    }

    window.addEventListener('pointerup', releaseJump)
    window.addEventListener('pointercancel', releaseJump)
    window.addEventListener('keyup', onKeyUp)

    return () => {
      window.removeEventListener('pointerup', releaseJump)
      window.removeEventListener('pointercancel', releaseJump)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [])

  useEffect(() => {
    return () => {
      if (finishTimerRef.current !== null) window.clearTimeout(finishTimerRef.current)
    }
  }, [])

  const requestJump = useCallback(() => {
    inputRef.current.jumpQueued = true
    inputRef.current.jumpHeld = true
  }, [])

  const releaseJump = useCallback(() => {
    inputRef.current.jumpHeld = false
  }, [])

  const keyboard = useGameKeyboard({
    enabled: status === 'playing' && !paused,
    onJumpStart: requestJump,
    onJumpEnd: releaseJump,
  })

  useAnimationFrame((dt) => {
    const state = stateRef.current
    const events = stepRunner(state, inputRef.current, dt, config)
    inputRef.current.jumpQueued = false

    if (events.platformsChanged) setPlatforms([...state.platforms])
    sceneRef.current?.render(state)

    if (events.finished && !finishedRef.current) {
      finishedRef.current = true
      setStatus('finished')
      finishTimerRef.current = window.setTimeout(() => onFinishRef.current(), 140)
    }
  }, status === 'playing' && !paused)

  function resume() {
    setPaused(false)
    sectionRef.current?.focus({ preventScroll: true })
  }

  function handleScenePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (status !== 'playing' || paused) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    event.preventDefault()
    requestJump()
  }

  return (
    <section
      aria-label={variant.label}
      className="relative flex h-full min-h-0 w-full select-none flex-col outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      onKeyDown={keyboard.onKeyDown}
      onKeyUp={keyboard.onKeyUp}
      ref={sectionRef}
      tabIndex={0}
    >
      <div
        className="relative mx-auto min-h-0 w-full max-w-[56rem] flex-1 overflow-hidden"
        onPointerDown={handleScenePointerDown}
        style={{ touchAction: 'none' }}
      >
        <RunnerScene
          platforms={platforms}
          reducedMotion={reducedMotion}
          sceneRef={sceneRef}
          tone={tone}
          variant={variant}
        />

        {paused ? (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-background/85 backdrop-blur-[2px]">
            <button
              autoFocus
              className="inline-flex min-h-11 min-w-28 items-center justify-center rounded-full border border-border bg-background px-5 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={resume}
              type="button"
            >
              Continuar
            </button>
          </div>
        ) : null}
      </div>
    </section>
  )
}
