import type { RunnerConfig } from './types'

export const SCENE_WIDTH = 800
export const SCENE_HEIGHT = 450
export const PLAYER_X = 176

/** Three floor levels, from lowest to highest. */
export const PLATFORM_LEVELS = [380, 320, 260] as const
export const START_LEVEL = 1

export const RUNNER_CONFIG: RunnerConfig = {
  baseSpeed: 250,
  maxSpeed: 560,
  speedStepMeters: 40,
  speedStepFactor: 1.1,
  pixelsPerMeter: 40,
  gravity: 1800,
  jumpVelocity: 580,
  doubleJumpVelocity: 520,
  maxJumps: 2,
  holdBoostMs: 160,
  holdGravityFactor: 0.5,
  jumpCutFactor: 0.55,
  coyoteMs: 80,
  jumpBufferMs: 100,
  platformMinWidth: 170,
  platformMaxWidth: 320,
  gapMin: 75,
  gapMax: 150,
}
