import type { EnfoqueConfig } from './types'

export const ENFOQUE_SCENE_WIDTH = 800
export const ENFOQUE_SCENE_HEIGHT = 450
export const ENFOQUE_CENTER_X = 400
export const ENFOQUE_CENTER_Y = 225

export const ENFOQUE_CONFIG: EnfoqueConfig = {
  pulseMinRadius: 24,
  pulseMaxRadius: 98,
  pulsePeriodMs: 1900,
  pulsePeriodStepMs: 55,
  pulsePeriodMinMs: 900,
  targetMinRadius: 34,
  targetMaxRadius: 86,
  targetTolerance: 15,
  toleranceStep: 0.55,
  toleranceMin: 7,
  tapCooldownMs: 280,
  lives: 3,
  targetMinDistance: 190,
  scenePadding: 44,
}
