'use client'

import { useImperativeHandle, useRef, type RefObject } from 'react'

import type { StatTone } from '../../../types'
import { statToneVar } from '../../tone'
import {
  ENFOQUE_CENTER_X,
  ENFOQUE_CENTER_Y,
  ENFOQUE_SCENE_HEIGHT,
  ENFOQUE_SCENE_WIDTH,
} from './config'
import type { EnfoqueSceneHandle, EnfoqueState, EnfoqueTarget } from './types'

const GRID_COLUMNS = 7
const GRID_ROWS = 5
const GRID_CELL = 64
const GRID_GAP = 18
const GRID_WIDTH = GRID_COLUMNS * GRID_CELL + (GRID_COLUMNS - 1) * GRID_GAP
const GRID_HEIGHT = GRID_ROWS * GRID_CELL + (GRID_ROWS - 1) * GRID_GAP
const GRID_START_X = (ENFOQUE_SCENE_WIDTH - GRID_WIDTH) / 2
const GRID_START_Y = (ENFOQUE_SCENE_HEIGHT - GRID_HEIGHT) / 2

type EnfoqueSceneProps = {
  sceneRef: RefObject<EnfoqueSceneHandle | null>
  target: EnfoqueTarget
  tone: StatTone
}

export function EnfoqueScene({ sceneRef, target, tone }: EnfoqueSceneProps) {
  const pulseRef = useRef<SVGCircleElement | null>(null)
  const accent = statToneVar[tone]

  useImperativeHandle(
    sceneRef,
    () => ({
      render(state: EnfoqueState) {
        pulseRef.current?.setAttribute('r', state.pulseRadius.toFixed(2))
      },
    }),
    [],
  )

  return (
    <svg
      aria-hidden="true"
      className="block h-full w-full"
      preserveAspectRatio="xMidYMid meet"
      viewBox={`0 0 ${ENFOQUE_SCENE_WIDTH} ${ENFOQUE_SCENE_HEIGHT}`}
    >
      <rect fill="var(--background)" height={ENFOQUE_SCENE_HEIGHT} width={ENFOQUE_SCENE_WIDTH} />

      <g opacity="0.55">
        {Array.from({ length: GRID_ROWS * GRID_COLUMNS }, (_, index) => {
          const row = Math.floor(index / GRID_COLUMNS)
          const column = index % GRID_COLUMNS

          return (
            <rect
              fill="none"
              height={GRID_CELL}
              key={index}
              rx="10"
              stroke={accent}
              strokeOpacity="0.06"
              strokeWidth="1"
              width={GRID_CELL}
              x={GRID_START_X + column * (GRID_CELL + GRID_GAP)}
              y={GRID_START_Y + row * (GRID_CELL + GRID_GAP)}
            />
          )
        })}
      </g>

      <circle
        cx={ENFOQUE_CENTER_X}
        cy={ENFOQUE_CENTER_Y}
        fill={accent}
        fillOpacity="0.18"
        r="24"
        ref={pulseRef}
        stroke={accent}
        strokeOpacity="0.85"
        strokeWidth="2"
      />

      <circle
        cx={target.x}
        cy={target.y}
        fill="none"
        r={target.radius}
        stroke={accent}
        strokeDasharray="10 10"
        strokeLinecap="round"
        strokeWidth="3"
      />
    </svg>
  )
}
