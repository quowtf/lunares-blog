import type { MinigameComponent, MinigameDefinition, MinigameId } from './types'

export const MINIGAMES: Partial<Record<MinigameId, MinigameDefinition>> = {
  bike: {
    enabled: true,
    id: 'bike',
    title: 'Cresta',
    load: () => import('./games/bike'),
  },
  boulder: {
    enabled: true,
    id: 'boulder',
    title: 'Salto',
    load: () => import('./games/boulder'),
  },
  code: {
    enabled: true,
    id: 'code',
    title: 'Enfoque',
    load: () => import('./games/code'),
  },
  coffee: {
    enabled: true,
    id: 'coffee',
    title: 'Línea',
    load: () => import('./games/coffee'),
  },
}

const moduleCache = new Map<MinigameId, Promise<{ default: MinigameComponent }>>()

export function getMinigame(id: MinigameId): MinigameDefinition | null {
  return MINIGAMES[id] ?? null
}

/** Shared loader so hover prefetch and the dialog reuse the same request. */
export function loadMinigame(id: MinigameId): Promise<{ default: MinigameComponent }> {
  const definition = getMinigame(id)
  if (!definition) return Promise.reject(new Error(`Unknown minigame: ${id}`))

  const cached = moduleCache.get(id)
  if (cached) return cached

  const request = definition.load()
  moduleCache.set(id, request)
  request.catch(() => {
    if (moduleCache.get(id) === request) moduleCache.delete(id)
  })

  return request
}
