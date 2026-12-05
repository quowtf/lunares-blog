import { clamp, lerp } from '../../engine/math'
import { createSeed, nextSeed, valueFromSeed } from '../../engine/rng'
import { BOULDER_READY_Y, BOULDER_SCENE_HEIGHT } from './config'
import type { BoulderConfig, BoulderEvents, BoulderHold, BoulderState } from './types'

const EMPTY_EVENTS: BoulderEvents = {
  holdsChanged: false,
  grabbed: false,
  missed: false,
  finished: false,
}

const KEPT_HOLDS = 8
const DIFFICULTY_HOLDS = 10

export function createBoulderState(seed = Date.now(), config: BoulderConfig): BoulderState {
  const state: BoulderState = {
    rngState: createSeed(seed),
    elapsedMs: 0,
    scroll: BOULDER_READY_Y,
    phase: 'ready',
    status: 'running',
    chargeMs: 0,
    climberY: BOULDER_READY_Y,
    velocityY: 0,
    peakHeight: 0,
    willGrab: false,
    currentId: 1,
    targetId: 2,
    nextHoldId: 3,
    gap: 0,
    targetTolerance: config.toleranceStart,
    reaches: 0,
    holds: [{ id: 1, worldY: 0, reached: true }],
  }

  generateTarget(state, config)
  return state
}

export function startBoulderCharge(state: BoulderState): boolean {
  if (state.status !== 'running' || state.phase !== 'ready') return false

  state.phase = 'charging'
  state.chargeMs = 0
  return true
}

export function releaseBoulderCharge(state: BoulderState, config: BoulderConfig): boolean {
  if (state.status !== 'running' || state.phase !== 'charging') return false

  const ratio = clamp(state.chargeMs / config.chargeMaxMs, 0, 1)
  const velocity = lerp(config.minJumpVelocity, config.maxJumpVelocity, ratio)
  const peakHeight = (velocity * velocity) / (2 * config.gravity)

  state.chargeMs = 0
  state.velocityY = -velocity
  state.climberY = BOULDER_READY_Y
  state.peakHeight = peakHeight
  state.willGrab = Math.abs(peakHeight - state.gap) <= state.targetTolerance
  state.phase = 'airborne'

  return true
}

export function stepBoulder(
  state: BoulderState,
  dtMs: number,
  config: BoulderConfig,
): BoulderEvents {
  const events: BoulderEvents = { ...EMPTY_EVENTS }
  if (state.status === 'finished') return events

  const dt = clamp(dtMs, 0, 50)
  const seconds = dt / 1000
  state.elapsedMs += dt

  if (state.phase === 'charging') {
    state.chargeMs = Math.min(config.chargeMaxMs, state.chargeMs + dt)
    return events
  }

  if (state.phase === 'airborne') {
    state.velocityY += config.gravity * seconds
    state.climberY += state.velocityY * seconds

    if (state.velocityY >= 0) {
      if (state.willGrab) {
        grabTarget(state, config, events)
      } else {
        state.climberY = BOULDER_READY_Y - state.peakHeight
        state.velocityY = 0
        state.phase = 'falling'
        events.missed = true
      }
    }

    return events
  }

  if (state.phase === 'falling') {
    state.velocityY += config.gravity * seconds
    state.climberY += state.velocityY * seconds

    if (state.climberY > BOULDER_SCENE_HEIGHT + 40) {
      state.phase = 'finished'
      state.status = 'finished'
      events.finished = true
    }
  }

  return events
}

function grabTarget(state: BoulderState, config: BoulderConfig, events: BoulderEvents) {
  const target = findHold(state, state.targetId)
  if (!target) return

  target.reached = true
  state.currentId = target.id
  state.scroll += state.gap
  state.climberY = BOULDER_READY_Y
  state.velocityY = 0
  state.phase = 'ready'
  state.reaches += 1

  generateTarget(state, config)
  state.holds = state.holds.slice(-KEPT_HOLDS)

  events.holdsChanged = true
  events.grabbed = true
}

function generateTarget(state: BoulderState, config: BoulderConfig) {
  const progress = clamp(state.reaches / DIFFICULTY_HOLDS, 0, 1)
  const gap = clamp(
    lerp(config.gapMin, config.gapMax, progress) + (randomUnit(state) - 0.5) * config.gapJitter,
    config.gapMin,
    config.gapMax,
  )
  const current = findHold(state, state.currentId)
  const worldY = (current?.worldY ?? 0) - gap
  const hold: BoulderHold = {
    id: state.nextHoldId,
    worldY,
    reached: false,
  }

  state.nextHoldId += 1
  state.holds.push(hold)
  state.targetId = hold.id
  state.gap = gap
  state.targetTolerance = Math.max(
    config.toleranceMin,
    config.toleranceStart - state.reaches * config.toleranceStep,
  )
}

function findHold(state: BoulderState, id: number): BoulderHold | undefined {
  return state.holds.find((hold) => hold.id === id)
}

function randomUnit(state: BoulderState): number {
  state.rngState = nextSeed(state.rngState)
  return valueFromSeed(state.rngState)
}
