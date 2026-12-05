'use client'

import type { MinigameProps } from '../types'
import { CrestaGame } from './cresta/cresta-game'

export default function BikeGame(props: MinigameProps) {
  return <CrestaGame {...props} />
}
