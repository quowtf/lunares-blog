'use client'

import type { MinigameProps } from '../types'
import { BoulderGame } from './boulder/boulder-game'

export default function Boulder(props: MinigameProps) {
  return <BoulderGame {...props} />
}
