import { getMinigame } from './registry'
import type { MinigameDefinition, MinigameId } from './types'

/**
 * `HomeStatCardData.id` is a string. Keep the map explicit so stats and games
 * stay decoupled and a single game can be disabled without touching the card.
 */
const STAT_TO_MINIGAME: Partial<Record<string, MinigameId>> = {
  bike: 'bike',
  boulder: 'boulder',
  code: 'code',
  coffee: 'coffee',
}

export function resolveMinigame(cardId: string): MinigameDefinition | null {
  const id = STAT_TO_MINIGAME[cardId]
  if (!id) return null

  const definition = getMinigame(id)
  return definition?.enabled ? definition : null
}
