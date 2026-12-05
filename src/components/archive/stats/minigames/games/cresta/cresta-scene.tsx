'use client'

import { useId, useImperativeHandle, useRef, type RefObject } from 'react'

import type { StatTone } from '../../../types'
import { statToneVar } from '../../tone'
import {
  CRESTA_BASE_Y,
  CRESTA_BIKE_X,
  CRESTA_CONFIG,
  CRESTA_SCENE_HEIGHT,
  CRESTA_SCENE_WIDTH,
} from './config'
import { sampleTerrain } from './engine'
import type { CrestaNode, CrestaSceneHandle, CrestaState } from './types'

type CrestaSceneProps = {
  nodes: CrestaNode[]
  sceneRef: RefObject<CrestaSceneHandle | null>
  tone: StatTone
  reducedMotion: boolean
}

const GRID_SIZE = 80
const GAUGE_X = 280
const GAUGE_WIDTH = 240
const GAUGE_Y = 424
const PATH_SAMPLE_PX = 20

function Bike({
  accent,
  frontWheelRef,
  rearWheelRef,
}: {
  accent: string
  frontWheelRef: RefObject<SVGGElement | null>
  rearWheelRef: RefObject<SVGGElement | null>
}) {
  return (
    <g>
      <g transform="translate(-22 -12)">
        <circle fill="none" r="12" stroke={accent} strokeWidth="2" />
        <g ref={rearWheelRef}>
          <path
            d="M 0 -8 L 0 8 M -8 0 L 8 0"
            stroke={accent}
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
        </g>
      </g>

      <g transform="translate(22 -12)">
        <circle fill="none" r="12" stroke={accent} strokeWidth="2" />
        <g ref={frontWheelRef}>
          <path
            d="M 0 -8 L 0 8 M -8 0 L 8 0"
            stroke={accent}
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
        </g>
      </g>

      <path
        d="M -22 -12 L 0 -16 L -6 -40 L 16 -42 L 22 -12 M -6 -40 L 0 -16"
        fill="none"
        stroke={accent}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      />
      <path
        d="M 16 -42 L 23 -44"
        fill="none"
        stroke={accent}
        strokeLinecap="round"
        strokeWidth="2"
      />

      <circle cx="3" cy="-59" fill={accent} r="4.5" />
      <path
        d="M 3 -54 L -6 -41 M 2 -51 L 16 -43 M -6 -41 L -2 -28 L 0 -16"
        fill="none"
        stroke={accent}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.2"
      />
    </g>
  )
}

function ridgePath(nodes: CrestaNode[]): string {
  if (nodes.length < 2) return ''

  const parts: string[] = [`M ${round(nodes[0].x)} ${round(nodes[0].y)}`]

  for (let index = 0; index < nodes.length - 1; index += 1) {
    const start = nodes[index]
    const end = nodes[index + 1]
    const span = Math.max(end.x - start.x, 1)
    const steps = Math.max(2, Math.ceil(span / PATH_SAMPLE_PX))

    for (let step = 1; step <= steps; step += 1) {
      const x = start.x + span * (step / steps)
      const { y } = sampleTerrain(nodes, x)

      parts.push(`L ${round(x)} ${round(y)}`)
    }
  }

  return parts.join(' ')
}

function round(value: number): number {
  return Math.round(value * 10) / 10
}

export function CrestaScene({ nodes, sceneRef, tone, reducedMotion }: CrestaSceneProps) {
  const worldRef = useRef<SVGGElement | null>(null)
  const patternRef = useRef<SVGPatternElement | null>(null)
  const bikeRef = useRef<SVGGElement | null>(null)
  const rearWheelRef = useRef<SVGGElement | null>(null)
  const frontWheelRef = useRef<SVGGElement | null>(null)
  const bandRef = useRef<SVGRectElement | null>(null)
  const dotRef = useRef<SVGCircleElement | null>(null)
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const gridId = `cresta-grid-${uid}`
  const accent = statToneVar[tone]
  const path = ridgePath(nodes)
  const first = nodes[0]
  const last = nodes.at(-1)
  const area =
    path && first && last
      ? `${path} L ${round(last.x)} ${CRESTA_SCENE_HEIGHT} L ${round(first.x)} ${CRESTA_SCENE_HEIGHT} Z`
      : ''

  useImperativeHandle(
    sceneRef,
    () => ({
      render(state: CrestaState) {
        worldRef.current?.setAttribute('transform', `translate(${-state.distancePx.toFixed(1)} 0)`)
        patternRef.current?.setAttribute(
          'patternTransform',
          reducedMotion
            ? 'translate(0 0)'
            : `translate(${-(state.distancePx % GRID_SIZE).toFixed(1)} 0)`,
        )

        const tilt = Math.max(-18, Math.min(18, (Math.atan(state.slope) * 180) / Math.PI))
        bikeRef.current?.setAttribute(
          'transform',
          `translate(${CRESTA_BIKE_X} ${state.terrainY.toFixed(1)}) rotate(${tilt.toFixed(1)})`,
        )

        const wheelDegrees = (state.distancePx * 180) / (Math.PI * 12)
        rearWheelRef.current?.setAttribute('transform', `rotate(${wheelDegrees.toFixed(1)})`)
        frontWheelRef.current?.setAttribute('transform', `rotate(${wheelDegrees.toFixed(1)})`)

        const bandLeft = gaugeX(state.bandMin)
        const bandRight = gaugeX(state.bandMax)
        bandRef.current?.setAttribute('x', String(round(Math.min(bandLeft, bandRight))))
        bandRef.current?.setAttribute('width', String(round(Math.abs(bandRight - bandLeft))))
        dotRef.current?.setAttribute('cx', String(round(gaugeX(state.speed))))
      },
    }),
    [reducedMotion],
  )

  return (
    <svg
      aria-hidden="true"
      className="block h-full w-full"
      preserveAspectRatio="xMidYMid meet"
      viewBox={`0 0 ${CRESTA_SCENE_WIDTH} ${CRESTA_SCENE_HEIGHT}`}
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

      <rect fill="var(--background)" height={CRESTA_SCENE_HEIGHT} width={CRESTA_SCENE_WIDTH} />
      <rect fill={`url(#${gridId})`} height={CRESTA_SCENE_HEIGHT} width={CRESTA_SCENE_WIDTH} />

      <g ref={worldRef}>
        {area ? <path d={area} fill={accent} opacity="0.09" /> : null}
        {path ? (
          <path
            d={path}
            fill="none"
            stroke={accent}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="0.85"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        ) : null}
      </g>

      <g ref={bikeRef} transform={`translate(${CRESTA_BIKE_X} ${CRESTA_BASE_Y})`}>
        <Bike accent={accent} frontWheelRef={frontWheelRef} rearWheelRef={rearWheelRef} />
      </g>

      <g>
        <line
          stroke={accent}
          strokeLinecap="round"
          strokeOpacity="0.14"
          strokeWidth="2"
          x1={GAUGE_X}
          x2={GAUGE_X + GAUGE_WIDTH}
          y1={GAUGE_Y}
          y2={GAUGE_Y}
        />
        <rect fill={accent} fillOpacity="0.32" height="8" ref={bandRef} rx="4" y={GAUGE_Y - 4} />
        <circle cx={GAUGE_X} cy={GAUGE_Y} fill={accent} ref={dotRef} r="4.5" />
      </g>
    </svg>
  )
}

function gaugeX(speed: number): number {
  const ratio =
    Math.max(0, Math.min(speed, CRESTA_CONFIG.absoluteMaxSpeed)) / CRESTA_CONFIG.absoluteMaxSpeed

  return GAUGE_X + ratio * GAUGE_WIDTH
}
