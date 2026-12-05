import type { ComponentType } from 'react'

import type { StatTone } from '../../../types'

export type Platform = {
  id: number
  worldX: number
  width: number
  y: number
  level: number
}

export type RunnerConfig = {
  baseSpeed: number
  maxSpeed: number
  speedStepMeters: number
  speedStepFactor: number
  pixelsPerMeter: number
  gravity: number
  jumpVelocity: number
  doubleJumpVelocity: number
  maxJumps: number
  holdBoostMs: number
  holdGravityFactor: number
  jumpCutFactor: number
  coyoteMs: number
  jumpBufferMs: number
  platformMinWidth: number
  platformMaxWidth: number
  gapMin: number
  gapMax: number
}

export type RunnerState = {
  rngState: number
  scroll: number
  distancePx: number
  speed: number
  feetY: number
  vy: number
  grounded: boolean
  coyoteMs: number
  jumpBufferMs: number
  jumpHoldMs: number
  jumpCutApplied: boolean
  jumpsUsed: number
  elapsedMs: number
  nextPlatformId: number
  nextPlatformX: number
  lastPlatformLevel: number
  platforms: Platform[]
  status: 'running' | 'finished'
}

export type RunnerInput = {
  jumpQueued: boolean
  jumpHeld: boolean
}

export type RunnerEvents = {
  platformsChanged: boolean
  finished: boolean
}

export type RunnerVariant = {
  id: string
  label: string
  config?: Partial<RunnerConfig>
  PlayerShape: ComponentType<{ tone: StatTone }>
}

export type RunnerSceneHandle = {
  render: (state: RunnerState) => void
}
