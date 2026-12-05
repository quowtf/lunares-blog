'use client'

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'

import { useAnimationFrame } from '../../hooks/use-animation-frame'
import { useGameKeyboard } from '../../hooks/use-game-keyboard'
import { usePageVisibility } from '../../hooks/use-page-visibility'
import type { MinigameProps } from '../../types'
import { BoulderScene } from './boulder-scene'
import { BOULDER_CONFIG, BOULDER_READY_Y } from './config'
import { createBoulderState, releaseBoulderCharge, startBoulderCharge, stepBoulder } from './engine'
import type { BoulderHold, BoulderSceneHandle, BoulderState } from './types'

export function BoulderGame({ onFinish, tone, reducedMotion }: MinigameProps) {
  const [initialState] = useState(() => createBoulderState(Date.now(), BOULDER_CONFIG))
  const stateRef = useRef<BoulderState>(initialState)
  const sceneRef = useRef<BoulderSceneHandle | null>(null)
  const sectionRef = useRef<HTMLElement | null>(null)
  const finishedRef = useRef(false)
  const finishTimerRef = useRef<number | null>(null)
  const onFinishRef = useRef(onFinish)
  onFinishRef.current = onFinish

  const [holds, setHolds] = useState<BoulderHold[]>(() => [...initialState.holds])
  const [tolerance, setTolerance] = useState(initialState.targetTolerance)
  const [announcement, setAnnouncement] = useState('')
  const [status, setStatus] = useState<'playing' | 'finished'>('playing')
  const [paused, setPaused] = useState(false)
  const visible = usePageVisibility()

  useEffect(() => {
    if (!visible) setPaused(true)
  }, [visible])

  useEffect(() => {
    if (!paused) return

    const state = stateRef.current
    if (state.phase === 'charging') {
      state.phase = 'ready'
      state.chargeMs = 0
      state.climberY = BOULDER_READY_Y
      sceneRef.current?.render(state)
    }
  }, [paused])

  useEffect(() => {
    sectionRef.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    return () => {
      if (finishTimerRef.current !== null) window.clearTimeout(finishTimerRef.current)
    }
  }, [])

  const startCharge = useCallback(() => {
    const state = stateRef.current
    if (!startBoulderCharge(state)) return
    sceneRef.current?.render(state)
  }, [])

  const releaseCharge = useCallback(() => {
    const state = stateRef.current
    if (!releaseBoulderCharge(state, BOULDER_CONFIG)) return
    sceneRef.current?.render(state)
  }, [])

  useEffect(() => {
    const release = () => releaseCharge()

    window.addEventListener('pointerup', release)
    window.addEventListener('pointercancel', release)

    return () => {
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', release)
    }
  }, [releaseCharge])

  const keyboard = useGameKeyboard({
    enabled: status === 'playing' && !paused,
    onJumpStart: startCharge,
    onJumpEnd: releaseCharge,
  })

  useAnimationFrame(
    (dt) => {
      const state = stateRef.current
      const events = stepBoulder(state, dt, BOULDER_CONFIG)

      if (events.holdsChanged) {
        setHolds([...state.holds])
        setTolerance(state.targetTolerance)
      }

      sceneRef.current?.render(state)

      if (events.grabbed) setAnnouncement('Presa alcanzada')
      if (events.missed) setAnnouncement('Caída')

      if (events.finished && !finishedRef.current) {
        finishedRef.current = true
        setStatus('finished')
        finishTimerRef.current = window.setTimeout(
          () => onFinishRef.current(),
          BOULDER_CONFIG.finishDelayMs,
        )
      }
    },
    status === 'playing' && !paused,
  )

  function resume() {
    setPaused(false)
    sectionRef.current?.focus({ preventScroll: true })
  }

  function handleScenePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (status !== 'playing' || paused) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    event.preventDefault()
    sectionRef.current?.focus({ preventScroll: true })
    startCharge()
  }

  return (
    <section
      aria-label="Salto"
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
        <BoulderScene
          holds={holds}
          reducedMotion={reducedMotion}
          sceneRef={sceneRef}
          tolerance={tolerance}
          tone={tone}
        />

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
