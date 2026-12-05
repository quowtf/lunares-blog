'use client'

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'

import { useAnimationFrame } from '../../hooks/use-animation-frame'
import { useGameKeyboard } from '../../hooks/use-game-keyboard'
import { usePageVisibility } from '../../hooks/use-page-visibility'
import type { MinigameProps } from '../../types'
import { CRESTA_CONFIG } from './config'
import { CrestaScene } from './cresta-scene'
import { createCrestaState, stepCresta } from './engine'
import type { CrestaSceneHandle, CrestaState } from './types'

export function CrestaGame({ onFinish, tone, reducedMotion }: MinigameProps) {
  const [initialState] = useState(() => createCrestaState(Date.now(), CRESTA_CONFIG))
  const stateRef = useRef<CrestaState>(initialState)
  const sceneRef = useRef<CrestaSceneHandle | null>(null)
  const sectionRef = useRef<HTMLElement | null>(null)
  const pedalingRef = useRef(false)
  const finishedRef = useRef(false)
  const finishTimerRef = useRef<number | null>(null)
  const onFinishRef = useRef(onFinish)
  onFinishRef.current = onFinish

  const [nodes, setNodes] = useState(() => [...initialState.nodes])
  const [announcement, setAnnouncement] = useState('')
  const [status, setStatus] = useState<'playing' | 'finished'>('playing')
  const [paused, setPaused] = useState(false)
  const visible = usePageVisibility()

  useEffect(() => {
    if (!visible) setPaused(true)
  }, [visible])

  useEffect(() => {
    if (!paused) return
    pedalingRef.current = false
  }, [paused])

  useEffect(() => {
    sectionRef.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    return () => {
      if (finishTimerRef.current !== null) window.clearTimeout(finishTimerRef.current)
    }
  }, [])

  const startPedaling = useCallback(() => {
    if (stateRef.current.status !== 'running') return
    pedalingRef.current = true
  }, [])

  const stopPedaling = useCallback(() => {
    pedalingRef.current = false
  }, [])

  useEffect(() => {
    const release = () => stopPedaling()

    window.addEventListener('pointerup', release)
    window.addEventListener('pointercancel', release)

    return () => {
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', release)
    }
  }, [stopPedaling])

  const keyboard = useGameKeyboard({
    enabled: status === 'playing' && !paused,
    onJumpStart: startPedaling,
    onJumpEnd: stopPedaling,
  })

  useAnimationFrame(
    (dt) => {
      const state = stateRef.current
      const events = stepCresta(state, pedalingRef.current, dt, CRESTA_CONFIG)

      if (events.nodesChanged) setNodes([...state.nodes])
      sceneRef.current?.render(state)

      if (events.finished && !finishedRef.current) {
        finishedRef.current = true
        pedalingRef.current = false
        setStatus('finished')
        setAnnouncement(events.failReason === 'overspeed' ? 'Perdiste el control' : 'Sin impulso')
        finishTimerRef.current = window.setTimeout(
          () => onFinishRef.current(),
          CRESTA_CONFIG.finishDelayMs,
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
    startPedaling()
  }

  return (
    <section
      aria-label="Cresta"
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
        <CrestaScene nodes={nodes} reducedMotion={reducedMotion} sceneRef={sceneRef} tone={tone} />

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
