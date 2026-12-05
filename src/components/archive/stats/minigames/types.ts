import type { ComponentType } from 'react'

import type { StatTone } from '../types'

export type MinigameId = 'bike' | 'coffee' | 'boulder' | 'code'

export type MinigameProps = {
  /** Called once when a round ends. */
  onFinish: () => void
  /** Leave the game without finishing. */
  onExit: () => void
  tone: StatTone
  reducedMotion: boolean
}

export type MinigameComponent = ComponentType<MinigameProps>

export type MinigameDefinition = {
  id: MinigameId
  title: string
  /** Code-level kill switch. Evaluated by the server component. */
  enabled: boolean
  /** Loader boundary. The game chunk never enters the initial bundle. */
  load: () => Promise<{ default: MinigameComponent }>
}
