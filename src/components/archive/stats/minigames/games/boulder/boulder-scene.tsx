'use client'

import { useId, useImperativeHandle, useRef, type RefObject } from 'react'

import type { StatTone } from '../../../types'
import { statToneVar } from '../../tone'
import { clamp } from '../../engine/math'
import {
  BOULDER_CONFIG,
  BOULDER_PLAYER_X,
  BOULDER_READY_Y,
  BOULDER_SCENE_HEIGHT,
  BOULDER_SCENE_WIDTH,
} from './config'
import type { BoulderHold, BoulderSceneHandle, BoulderState } from './types'

type BoulderSceneProps = {
  holds: BoulderHold[]
  sceneRef: RefObject<BoulderSceneHandle | null>
  tolerance: number
  tone: StatTone
  reducedMotion: boolean
}

const GRID_SIZE = 80
const CHARGE_X = BOULDER_PLAYER_X + 58
const CHARGE_BOTTOM = BOULDER_READY_Y - 10
const CHARGE_HEIGHT = 78

function Boulderer({ accent }: { accent: string }) {
  return (
    <g>
      <path
        d="M -17 -5 Q -8 0 0 0 Q 8 0 17 -5"
        fill="none"
        stroke={accent}
        strokeLinecap="round"
        strokeWidth="3"
      />
      <path
        d="M 0 0 L 0 25 M 0 25 L -12 45 M 0 25 L 12 45"
        fill="none"
        stroke={accent}
        strokeLinecap="round"
        strokeWidth="3"
      />
      <circle cx="0" cy="33" fill={accent} r="8" />
    </g>
  )
}

export function BoulderScene({
  holds,
  sceneRef,
  tolerance,
  tone,
  reducedMotion,
}: BoulderSceneProps) {
  const worldRef = useRef<SVGGElement | null>(null)
  const playerRef = useRef<SVGGElement | null>(null)
  const patternRef = useRef<SVGPatternElement | null>(null)
  const chargeGroupRef = useRef<SVGGElement | null>(null)
  const chargeFillRef = useRef<SVGLineElement | null>(null)
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const gridId = `boulder-grid-${uid}`
  const accent = statToneVar[tone]
  const target = holds[holds.length - 1]
  const current = holds[holds.length - 2]

  useImperativeHandle(
    sceneRef,
    () => ({
      render(state: BoulderState) {
        worldRef.current?.setAttribute('transform', `translate(0 ${state.scroll.toFixed(1)})`)
        patternRef.current?.setAttribute(
          'patternTransform',
          reducedMotion
            ? 'translate(0 0)'
            : `translate(0 ${(state.scroll % GRID_SIZE).toFixed(1)})`,
        )
        playerRef.current?.setAttribute(
          'transform',
          `translate(${BOULDER_PLAYER_X} ${state.climberY.toFixed(1)})`,
        )

        const charging = state.phase === 'charging'
        const ratio = charging ? clamp(state.chargeMs / BOULDER_CONFIG.chargeMaxMs, 0, 1) : 0
        chargeGroupRef.current?.setAttribute('opacity', charging ? '1' : '0')
        chargeFillRef.current?.setAttribute('y2', String(CHARGE_BOTTOM - ratio * CHARGE_HEIGHT))
      },
    }),
    [reducedMotion],
  )

  return (
    <svg
      aria-hidden="true"
      className="block h-full w-full"
      preserveAspectRatio="xMidYMid meet"
      viewBox={`0 0 ${BOULDER_SCENE_WIDTH} ${BOULDER_SCENE_HEIGHT}`}
    >
      <defs>
        <pattern
          height={GRID_SIZE}
          id={gridId}
          patternUnits="userSpaceOnUse"
          ref={patternRef}
          width={GRID_SIZE}
        >
          <path
            d="M 0 0 L 0 80 M 0 0 L 80 0"
            fill="none"
            stroke={accent}
            strokeOpacity="0.05"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        </pattern>
      </defs>

      <rect fill="var(--background)" height={BOULDER_SCENE_HEIGHT} width={BOULDER_SCENE_WIDTH} />
      <rect fill={`url(#${gridId})`} height={BOULDER_SCENE_HEIGHT} width={BOULDER_SCENE_WIDTH} />

      <g ref={worldRef}>
        {holds.map((hold) => {
          const isTarget = hold.id === target?.id
          const isCurrent = hold.id === current?.id

          return (
            <g key={hold.id} transform={`translate(${BOULDER_PLAYER_X} ${hold.worldY})`}>
              {isTarget ? (
                <circle
                  fill="none"
                  r={tolerance}
                  stroke={accent}
                  strokeDasharray="8 8"
                  strokeLinecap="round"
                  strokeOpacity="0.45"
                  strokeWidth="2"
                />
              ) : null}

              <ellipse
                fill={hold.reached ? accent : 'var(--background)'}
                fillOpacity={hold.reached ? (isCurrent ? 0.9 : 0.35) : 0}
                rx={BOULDER_CONFIG.holdRadius}
                ry={BOULDER_CONFIG.holdRadius * 0.68}
                stroke={accent}
                strokeOpacity={hold.reached ? (isCurrent ? 0.9 : 0.35) : 0.7}
                strokeWidth="2"
              />

              {isTarget ? (
                <ellipse
                  fill={accent}
                  fillOpacity="0.16"
                  rx={BOULDER_CONFIG.targetRadius}
                  ry={BOULDER_CONFIG.targetRadius * 0.68}
                  stroke="none"
                />
              ) : null}
            </g>
          )
        })}
      </g>

      <g ref={playerRef} transform={`translate(${BOULDER_PLAYER_X} ${BOULDER_READY_Y})`}>
        <Boulderer accent={accent} />
      </g>

      <g opacity="0" ref={chargeGroupRef}>
        <line
          stroke={accent}
          strokeLinecap="round"
          strokeOpacity="0.14"
          strokeWidth="7"
          x1={CHARGE_X}
          x2={CHARGE_X}
          y1={CHARGE_BOTTOM}
          y2={CHARGE_BOTTOM - CHARGE_HEIGHT}
        />
        <line
          ref={chargeFillRef}
          stroke={accent}
          strokeLinecap="round"
          strokeOpacity="0.9"
          strokeWidth="7"
          x1={CHARGE_X}
          x2={CHARGE_X}
          y1={CHARGE_BOTTOM}
          y2={CHARGE_BOTTOM}
        />
      </g>
    </svg>
  )
}
