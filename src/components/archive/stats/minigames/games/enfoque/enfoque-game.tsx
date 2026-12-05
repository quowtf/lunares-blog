'use client'

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from 'react'

import { useAnimationFrame } from '../../hooks/use-animation-frame'
import { useGameKeyboard } from '../../hooks/use-game-keyboard'
import { usePageVisibility } from '../../hooks/use-page-visibility'
import { statToneVar } from '../../tone'
import type { MinigameProps } from '../../types'
import { ENFOQUE_CONFIG } from './config'
import { createEnfoqueState, stepEnfoque, tryEnfoque } from './engine'
import { EnfoqueScene } from './enfoque-scene'
import type { EnfoqueSceneHandle, EnfoqueState } from './types'

const CONFIG = ENFOQUE_CONFIG

export function EnfoqueGame({ onFinish, tone }: MinigameProps) {
  const [initialState] = useState(() => createEnfoqueState(Date.now(), CONFIG))
  const stateRef = useRef<EnfoqueState>(initialState)
  const sceneRef = useRef<EnfoqueSceneHandle | null>(null)
  const sectionRef = useRef<HTMLElement | null>(null)
  const finishTimerRef = useRef<number | null>(null)
  const onFinishRef = useRef(onFinish)
  onFinishRef.current = onFinish

  const [snapshot, setSnapshot] = useState(() => ({
    target: initialState.target,
    lives: initialState.lives,
  }))
  const [announcement, setAnnouncement] = useState('')
  const [status, setStatus] = useState<'playing' | 'finished'>('playing')
  const [paused, setPaused] = useState(false)
  const visible = usePageVisibility()
  const accent = statToneVar[tone]

  useEffect(() => {
    if (!visible) setPaused(true)
  }, [visible])

  useEffect(() => {
    sectionRef.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    return () => {
      if (finishTimerRef.current !== null) window.clearTimeout(finishTimerRef.current)
    }
  }, [])

  const handleAction = useCallback(() => {
    const state = stateRef.current
    if (state.status === 'finished') return

    const events = tryEnfoque(state, CONFIG)
    sceneRef.current?.render(state)

    if (events.targetChanged || events.livesChanged) {
      setSnapshot({ target: state.target, lives: state.lives })
    }

    if (events.hit) {
      setAnnouncement('Acierto')
    }

    if (events.miss) {
      setAnnouncement(events.finished ? 'Fin del juego' : `Fallo. Quedan ${state.lives} vidas.`)
    }

    if (events.finished) {
      setStatus('finished')
      finishTimerRef.current = window.setTimeout(() => onFinishRef.current(), 260)
    }
  }, [])

  const keyboard = useGameKeyboard({
    enabled: status === 'playing' && !paused,
    onJumpEnd: noop,
    onJumpStart: handleAction,
  })

  useAnimationFrame((dt) => {
    const state = stateRef.current
    stepEnfoque(state, dt, CONFIG)
    sceneRef.current?.render(state)
  }, status === 'playing' && !paused)

  function resume() {
    setPaused(false)
    sectionRef.current?.focus({ preventScroll: true })
  }

  function handleScenePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (status !== 'playing' || paused) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    event.preventDefault()
    sectionRef.current?.focus({ preventScroll: true })
    handleAction()
  }

  return (
    <section
      aria-label="Enfoque"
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
        <div className="pointer-events-none absolute left-4 top-4 z-10 flex items-center gap-2">
          {Array.from({ length: CONFIG.lives }, (_, index) => {
            const alive = index < snapshot.lives

            return (
              <span
                className="h-2.5 w-2.5 rounded-full border"
                key={index}
                style={{
                  backgroundColor: alive ? accent : 'transparent',
                  borderColor: alive ? accent : 'var(--border)',
                }}
              />
            )
          })}
          <span className="sr-only">{snapshot.lives} vidas</span>
        </div>

        <EnfoqueScene sceneRef={sceneRef} target={snapshot.target} tone={tone} />

        <p aria-live="polite" className="sr-only" role="status">
          {announcement}
        </p>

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

function noop() {}
