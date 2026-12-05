import { clamp, lerp } from '../../engine/math'
import { createSeed, nextSeed, valueFromSeed } from '../../engine/rng'
import {
  PLATFORM_LEVELS,
  PLAYER_X,
  SCENE_HEIGHT,
  SCENE_WIDTH,
  START_LEVEL,
} from './config'
import type {
  Platform,
  RunnerConfig,
  RunnerEvents,
  RunnerInput,
  RunnerState,
} from './types'

const EMPTY_EVENTS: RunnerEvents = {
  platformsChanged: false,
  finished: false,
}

export function createRunnerState(seed = Date.now(), config: RunnerConfig): RunnerState {
  const startY = PLATFORM_LEVELS[START_LEVEL]

  return {
    rngState: createSeed(seed),
    scroll: 0,
    distancePx: 0,
    speed: config.baseSpeed,
    feetY: startY,
    vy: 0,
    grounded: true,
    coyoteMs: config.coyoteMs,
    jumpBufferMs: 0,
    jumpHoldMs: 0,
    jumpCutApplied: false,
    jumpsUsed: 0,
    elapsedMs: 0,
    nextPlatformId: 2,
    nextPlatformX: 700,
    lastPlatformLevel: START_LEVEL,
    platforms: [
      {
        id: 1,
        worldX: -400,
        width: 1100,
        y: startY,
        level: START_LEVEL,
      },
    ],
    status: 'running',
  }
}

export function speedAt(distanceMeters: number, config: RunnerConfig): number {
  const steps = Math.floor(distanceMeters / config.speedStepMeters)
  return Math.min(config.baseSpeed * Math.pow(config.speedStepFactor, steps), config.maxSpeed)
}

export function distanceMeters(state: RunnerState, config: RunnerConfig): number {
  return Math.floor(state.distancePx / config.pixelsPerMeter)
}

export function stepRunner(
  state: RunnerState,
  input: RunnerInput,
  dtMs: number,
  config: RunnerConfig,
): RunnerEvents {
  const events: RunnerEvents = { ...EMPTY_EVENTS }
  if (state.status === 'finished') return events

  const dt = clamp(dtMs, 0, 50)
  state.elapsedMs += dt

  const meters = distanceMeters(state, config)
  state.speed = speedAt(meters, config)
  const delta = (state.speed * dt) / 1000
  state.scroll += delta
  state.distancePx += delta

  updateJump(state, input, dt, config)
  const fell = updateVertical(state, input, dt, config)

  generateAhead(state, config, events)
  removeOffscreen(state, events)

  if (fell) {
    state.status = 'finished'
    events.finished = true
  }

  return events
}

function updateJump(state: RunnerState, input: RunnerInput, dt: number, config: RunnerConfig) {
  state.jumpBufferMs = Math.max(0, state.jumpBufferMs - dt)
  if (input.jumpQueued) state.jumpBufferMs = config.jumpBufferMs

  if (state.grounded) {
    state.coyoteMs = config.coyoteMs
  } else {
    state.coyoteMs = Math.max(0, state.coyoteMs - dt)
  }

  const groundJump = state.grounded || state.coyoteMs > 0
  const airJump = !state.grounded && state.jumpsUsed < config.maxJumps
  if (state.jumpBufferMs <= 0 || (!groundJump && !airJump)) return

  state.vy = -(groundJump ? config.jumpVelocity : config.doubleJumpVelocity)
  state.grounded = false
  state.jumpBufferMs = 0
  state.coyoteMs = 0
  state.jumpHoldMs = config.holdBoostMs
  state.jumpCutApplied = false
  state.jumpsUsed += 1
}

function updateVertical(
  state: RunnerState,
  input: RunnerInput,
  dt: number,
  config: RunnerConfig,
): boolean {
  if (state.grounded) {
    const support = findSupport(state)

    if (support) {
      state.feetY = support.y
      state.vy = 0
      return false
    }

    state.grounded = false
  }

  if (!input.jumpHeld && !state.jumpCutApplied && state.vy < 0) {
    state.vy *= config.jumpCutFactor
    state.jumpCutApplied = true
  }

  let gravity = config.gravity

  if (state.jumpHoldMs > 0 && input.jumpHeld && state.vy < 0) {
    gravity *= config.holdGravityFactor
    state.jumpHoldMs = Math.max(0, state.jumpHoldMs - dt)
  } else {
    state.jumpHoldMs = 0
  }

  const previousFeetY = state.feetY
  const seconds = dt / 1000
  state.vy += gravity * seconds
  state.feetY += state.vy * seconds

  if (state.vy > 0) {
    const landing = findLanding(state, previousFeetY, state.feetY)

    if (landing) {
      state.feetY = landing.y
      state.vy = 0
      state.grounded = true
      state.jumpsUsed = 0
      state.jumpCutApplied = false
      state.jumpHoldMs = 0
    }
  }

  return state.feetY > SCENE_HEIGHT + 40
}

function randomUnit(state: RunnerState): number {
  state.rngState = nextSeed(state.rngState)
  return valueFromSeed(state.rngState)
}

function findSupport(state: RunnerState): Platform | null {
  const playerWorldX = state.scroll + PLAYER_X
  let support: Platform | null = null

  for (const platform of state.platforms) {
    if (playerWorldX < platform.worldX || playerWorldX > platform.worldX + platform.width) continue
    if (Math.abs(state.feetY - platform.y) > 3) continue
    if (!support || platform.y < support.y) support = platform
  }

  return support
}

function findLanding(state: RunnerState, previousFeetY: number, feetY: number): Platform | null {
  const playerWorldX = state.scroll + PLAYER_X
  let landing: Platform | null = null

  for (const platform of state.platforms) {
    if (playerWorldX < platform.worldX || playerWorldX > platform.worldX + platform.width) continue
    if (previousFeetY > platform.y || feetY < platform.y) continue
    if (!landing || platform.y < landing.y) landing = platform
  }

  return landing
}

function generateAhead(state: RunnerState, config: RunnerConfig, events: RunnerEvents) {
  const ahead = state.scroll + SCENE_WIDTH + 400
  let guard = 0

  while (state.nextPlatformX < ahead && guard < 8) {
    guard += 1

    const progress = clamp(state.distancePx / 3600, 0, 1)
    const width = clamp(
      lerp(config.platformMaxWidth, config.platformMinWidth, progress) +
        (randomUnit(state) - 0.5) * 50,
      config.platformMinWidth,
      config.platformMaxWidth,
    )
    const level = pickLevel(state)
    const gap = clamp(
      lerp(config.gapMin, config.gapMax, progress) + randomUnit(state) * 20,
      config.gapMin,
      level > state.lastPlatformLevel ? Math.min(config.gapMax, 110) : config.gapMax,
    )
    const worldX = state.nextPlatformX + gap
    const platform: Platform = {
      id: state.nextPlatformId,
      worldX,
      width,
      y: PLATFORM_LEVELS[level],
      level,
    }

    state.platforms.push(platform)
    state.nextPlatformId += 1
    state.nextPlatformX = worldX + width
    state.lastPlatformLevel = level
    events.platformsChanged = true
  }
}

function pickLevel(state: RunnerState): number {
  if (state.nextPlatformId <= 3) return START_LEVEL

  const roll = randomUnit(state)
  const delta = roll < 0.45 ? 0 : roll < 0.75 ? -1 : 1
  return clamp(state.lastPlatformLevel + delta, 0, PLATFORM_LEVELS.length - 1)
}

function removeOffscreen(state: RunnerState, events: RunnerEvents) {
  const cutoff = state.scroll - 300
  const next = state.platforms.filter((platform) => platform.worldX + platform.width > cutoff)

  if (next.length !== state.platforms.length) {
    state.platforms = next
    events.platformsChanged = true
  }
}
