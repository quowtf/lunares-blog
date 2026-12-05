'use client'

import type { MinigameProps } from '../types'
import { EnfoqueGame } from './enfoque/enfoque-game'

export default function CodeGame(props: MinigameProps) {
  return <EnfoqueGame {...props} />
}
