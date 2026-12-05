'use client'

import { useId, useImperativeHandle, useRef, type RefObject } from 'react'

import type { StatTone } from '../../../types'
import { statToneVar } from '../../tone'
import {
  PLATFORM_LEVELS,
  PLAYER_X,
  SCENE_HEIGHT,
  SCENE_WIDTH,
  START_LEVEL,
} from './config'
import type { Platform, RunnerSceneHandle, RunnerState, RunnerVariant } from './types'

type RunnerSceneProps = {
  sceneRef: RefObject<RunnerSceneHandle | null>
  platforms: Platform[]
  tone: StatTone
  reducedMotion: boolean
  variant: RunnerVariant
}

export function RunnerScene({
  sceneRef,
  platforms,
  tone,
  reducedMotion,
  variant,
}: RunnerSceneProps) {
  const worldRef = useRef<SVGGElement | null>(null)
  const playerRef = useRef<SVGGElement | null>(null)
  const patternRef = useRef<SVGPatternElement | null>(null)
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const gridId = `runner-grid-${uid}`
  const accent = statToneVar[tone]
  const PlayerShape = variant.PlayerShape

  useImperativeHandle(
    sceneRef,
    () => ({
      render(state: RunnerState) {
        worldRef.current?.setAttribute('transform', `translate(${-state.scroll} 0)`)
        patternRef.current?.setAttribute(
          'patternTransform',
          reducedMotion ? 'translate(0 0)' : `translate(${-(state.scroll % 80)} 0)`,
        )
        playerRef.current?.setAttribute(
          'transform',
          `translate(${PLAYER_X} ${state.feetY.toFixed(1)})`,
        )
      },
    }),
    [reducedMotion],
  )

  return (
    <svg
      aria-hidden="true"
      className="block h-full w-full"
      preserveAspectRatio="xMidYMid meet"
      viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
    >
      <defs>
        <pattern height="80" id={gridId} patternUnits="userSpaceOnUse" ref={patternRef} width="80">
          <path
            d="M 0 0 L 0 80"
            fill="none"
            stroke={accent}
            strokeOpacity="0.05"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        </pattern>
      </defs>

      <rect fill="var(--background)" height={SCENE_HEIGHT} width={SCENE_WIDTH} />
      <rect fill={`url(#${gridId})`} height={SCENE_HEIGHT} width={SCENE_WIDTH} />

      <g ref={worldRef}>
        {platforms.map((platform) => (
          <line
            key={platform.id}
            stroke={accent}
            strokeLinecap="round"
            strokeOpacity="0.8"
            strokeWidth="3"
            vectorEffect="non-scaling-stroke"
            x1={platform.worldX}
            x2={platform.worldX + platform.width}
            y1={platform.y}
            y2={platform.y}
          />
        ))}
      </g>

      <g
        ref={playerRef}
        transform={`translate(${PLAYER_X} ${PLATFORM_LEVELS[START_LEVEL]})`}
      >
        <PlayerShape tone={tone} />
      </g>
    </svg>
  )
}
