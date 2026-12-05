import { clamp, lerp } from '../../engine/math'
import { createSeed, nextSeed, valueFromSeed } from '../../engine/rng'
import {
  ENFOQUE_CENTER_X,
  ENFOQUE_CENTER_Y,
  ENFOQUE_SCENE_HEIGHT,
  ENFOQUE_SCENE_WIDTH,
} from './config'
import type { EnfoqueConfig, EnfoqueEvents, EnfoqueState, EnfoqueTarget } from './types'

const EMPTY_EVENTS: EnfoqueEvents = {
  hit: false,
  miss: false,
  targetChanged: false,
  livesChanged: false,
  finished: false,
}

export function pulsePeriodMs(state: EnfoqueState, config: EnfoqueConfig): number {
  return Math.max(
    config.pulsePeriodMinMs,
    config.pulsePeriodMs - state.hits * config.pulsePeriodStepMs,
  )
}

export function targetTolerance(state: EnfoqueState, config: EnfoqueConfig): number {
  return Math.max(config.toleranceMin, config.targetTolerance - state.hits * config.toleranceStep)
}

export function radiusForPhase(phase: number, config: EnfoqueConfig): number {
  const wave = 0.5 - 0.5 * Math.cos(2 * Math.PI * phase)
  return lerp(config.pulseMinRadius, config.pulseMaxRadius, wave)
}

export function createEnfoqueState(seed = Date.now(), config: EnfoqueConfig): EnfoqueState {
  const state: EnfoqueState = {
    rngState: createSeed(seed),
    elapsedMs: 0,
    pulsePhase: 0,
    pulseRadius: config.pulseMinRadius,
    target: { x: ENFOQUE_CENTER_X, y: ENFOQUE_CENTER_Y, radius: config.targetMinRadius },
    hits: 0,
    lives: config.lives,
    cooldownMs: 0,
    status: 'running',
  }

  state.target = pickTarget(state, config)

  return state
}

export function stepEnfoque(state: EnfoqueState, dtMs: number, config: EnfoqueConfig) {
  if (state.status === 'finished') return

  const dt = clamp(dtMs, 0, 50)
  state.elapsedMs += dt
  state.cooldownMs = Math.max(0, state.cooldownMs - dt)
  state.pulsePhase = (state.pulsePhase + dt / pulsePeriodMs(state, config)) % 1
  state.pulseRadius = radiusForPhase(state.pulsePhase, config)
}

export function tryEnfoque(
  state: EnfoqueState,
  config: EnfoqueConfig,
): EnfoqueEvents {
  const events: EnfoqueEvents = { ...EMPTY_EVENTS }
  if (state.status === 'finished' || state.cooldownMs > 0) return events

  const currentRadius = radiusForPhase(state.pulsePhase, config)
  const difference = Math.abs(currentRadius - state.target.radius)

  if (difference <= targetTolerance(state, config)) {
    state.hits += 1
    state.cooldownMs = config.tapCooldownMs
    state.target = pickTarget(state, config)
    events.hit = true
    events.targetChanged = true
    return events
  }

  state.lives = Math.max(0, state.lives - 1)
  state.cooldownMs = config.tapCooldownMs
  events.miss = true
  events.livesChanged = true

  if (state.lives === 0) {
    state.status = 'finished'
    events.finished = true
  }

  return events
}

function randomUnit(state: EnfoqueState): number {
  state.rngState = nextSeed(state.rngState)
  return valueFromSeed(state.rngState)
}

function pickTarget(state: EnfoqueState, config: EnfoqueConfig): EnfoqueTarget {
  const radius = lerp(config.targetMinRadius, config.targetMaxRadius, randomUnit(state))
  const marginX = radius + config.scenePadding
  const marginY = radius + config.scenePadding

  for (let attempt = 0; attempt < 32; attempt += 1) {
    const x = marginX + randomUnit(state) * (ENFOQUE_SCENE_WIDTH - marginX * 2)
    const y = marginY + randomUnit(state) * (ENFOQUE_SCENE_HEIGHT - marginY * 2)
    const distance = Math.hypot(x - ENFOQUE_CENTER_X, y - ENFOQUE_CENTER_Y)

    if (distance >= config.targetMinDistance) return { x, y, radius }
  }

  const side = randomUnit(state) < 0.5 ? -1 : 1

  return {
    x: ENFOQUE_CENTER_X + side * (radius + config.targetMinDistance),
    y: ENFOQUE_CENTER_Y,
    radius,
  }
}
