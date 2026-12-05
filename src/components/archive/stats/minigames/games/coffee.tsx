'use client'

import type { StatTone } from '../../types'
import { statToneVar } from '../tone'
import type { MinigameProps } from '../types'
import { RunnerGame } from './runner/runner-game'
import type { RunnerVariant } from './runner/types'

function CoffeeBean({ tone }: { tone: StatTone }) {
  const accent = statToneVar[tone]

  return (
    <g>
      <ellipse
        cx="0"
        cy="-22"
        fill={accent}
        rx="24"
        ry="22"
        stroke="var(--background)"
        strokeWidth="3"
      />
      <path
        d="M -11 -38 Q 4 -22 -7 -6"
        fill="none"
        stroke="var(--background)"
        strokeLinecap="round"
        strokeOpacity="0.6"
        strokeWidth="3"
      />
    </g>
  )
}

const COFFEE_VARIANT: RunnerVariant = {
  id: 'coffee',
  label: 'Línea',
  PlayerShape: CoffeeBean,
}

export default function CoffeeGame(props: MinigameProps) {
  return <RunnerGame {...props} variant={COFFEE_VARIANT} />
}
