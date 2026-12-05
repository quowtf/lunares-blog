import type { BoulderConfig } from './types'

export const BOULDER_SCENE_WIDTH = 800
export const BOULDER_SCENE_HEIGHT = 450
export const BOULDER_PLAYER_X = 400
/** Screen y where the current hold rests. Keeps the climber visible. */
export const BOULDER_READY_Y = 330

export const BOULDER_CONFIG: BoulderConfig = {
  gravity: 1800,
  chargeMaxMs: 700,
  minJumpVelocity: 540,
  maxJumpVelocity: 860,
  gapMin: 84,
  gapMax: 188,
  gapJitter: 16,
  toleranceStart: 28,
  toleranceMin: 13,
  toleranceStep: 1.3,
  holdRadius: 13,
  targetRadius: 18,
  finishDelayMs: 260,
}
