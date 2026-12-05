import type { CrestaConfig } from './types'

export const CRESTA_SCENE_WIDTH = 800
export const CRESTA_SCENE_HEIGHT = 450
/** Fixed screen x of the bike. */
export const CRESTA_BIKE_X = 200
export const CRESTA_BASE_Y = 300
export const CRESTA_TERRAIN_MIN_Y = 210
export const CRESTA_TERRAIN_MAX_Y = 380

export const CRESTA_CONFIG: CrestaConfig = {
  pedalAccel: 470,
  coastDrag: 160,
  slopeGravity: 1000,
  startSpeed: 330,
  bandMin: 70,
  bandMaxStart: 620,
  bandMaxMin: 500,
  difficultyDistancePx: 6000,
  amplitudeStart: 34,
  amplitudeMax: 70,
  amplitudeJitter: 10,
  spanStart: 440,
  spanMin: 300,
  spanJitter: 40,
  absoluteMaxSpeed: 720,
  finishDelayMs: 260,
}
