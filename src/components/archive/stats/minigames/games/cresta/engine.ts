import { clamp, lerp } from '../../engine/math'
import { createSeed, nextSeed, valueFromSeed } from '../../engine/rng'
import {
  CRESTA_BIKE_X,
  CRESTA_BASE_Y,
  CRESTA_SCENE_WIDTH,
  CRESTA_TERRAIN_MAX_Y,
  CRESTA_TERRAIN_MIN_Y,
} from './config'
import type { CrestaConfig, CrestaEvents, CrestaNode, CrestaState } from './types'

const EMPTY_EVENTS: CrestaEvents = {
  nodesChanged: false,
  finished: false,
  failReason: null,
}

/** Keep enough terrain behind the bike to cover the left edge after the scroll. */
const BEHIND_PX = 400
const AHEAD_PX = 400
const MAX_NODES_PER_STEP = 12

export function createCrestaState(seed = Date.now(), config: CrestaConfig): CrestaState {
  const state: CrestaState = {
    rngState: createSeed(seed),
    elapsedMs: 0,
    distancePx: 0,
    speed: config.startSpeed,
    slope: 0,
    terrainY: CRESTA_BASE_Y,
    bandMin: config.bandMin,
    bandMax: config.bandMaxStart,
    status: 'running',
    nodes: [
      { id: 1, x: -600, y: CRESTA_BASE_Y },
      { id: 2, x: 350, y: CRESTA_BASE_Y },
    ],
    nextNodeId: 3,
    nextNodeX: 350,
    nextNodeY: CRESTA_BASE_Y,
    nextDirection: 1,
  }

  fillNodes(state, config, { ...EMPTY_EVENTS })
  updateBand(state, config)

  const sample = sampleTerrain(state.nodes, CRESTA_BIKE_X)
  state.terrainY = sample.y
  state.slope = sample.slope

  return state
}

export function stepCresta(
  state: CrestaState,
  pedaling: boolean,
  dtMs: number,
  config: CrestaConfig,
): CrestaEvents {
  const events: CrestaEvents = { ...EMPTY_EVENTS }
  if (state.status === 'finished') return events

  const dt = clamp(dtMs, 0, 50)
  const seconds = dt / 1000
  state.elapsedMs += dt

  const acceleration =
    (pedaling ? config.pedalAccel : -config.coastDrag) + config.slopeGravity * state.slope

  state.speed = clamp(state.speed + acceleration * seconds, 0, config.absoluteMaxSpeed)
  state.distancePx += state.speed * seconds

  updateBand(state, config)
  fillNodes(state, config, events)
  removeNodes(state, events)

  const sample = sampleTerrain(state.nodes, state.distancePx + CRESTA_BIKE_X)
  state.terrainY = sample.y
  state.slope = sample.slope

  if (state.speed >= state.bandMax) {
    finish(state, events, 'overspeed')
  } else if (state.speed <= state.bandMin) {
    finish(state, events, 'stall')
  }

  return events
}

/** Smooth height and slope of the ridge at a world x. */
export function sampleTerrain(nodes: CrestaNode[], worldX: number): { y: number; slope: number } {
  for (let index = 0; index < nodes.length - 1; index += 1) {
    const start = nodes[index]
    const end = nodes[index + 1]

    if (worldX > end.x) continue

    const span = Math.max(end.x - start.x, 1)
    const t = clamp((worldX - start.x) / span, 0, 1)
    const shape = 0.5 - 0.5 * Math.cos(Math.PI * t)

    return {
      y: start.y + (end.y - start.y) * shape,
      slope: ((end.y - start.y) * Math.PI * Math.sin(Math.PI * t)) / (2 * span),
    }
  }

  const last = nodes.at(-1)

  return { y: last?.y ?? CRESTA_BASE_Y, slope: 0 }
}

function updateBand(state: CrestaState, config: CrestaConfig) {
  const progress = clamp(state.distancePx / config.difficultyDistancePx, 0, 1)
  state.bandMax = lerp(config.bandMaxStart, config.bandMaxMin, progress)
}

function fillNodes(state: CrestaState, config: CrestaConfig, events: CrestaEvents) {
  const ahead = state.distancePx + CRESTA_BIKE_X + CRESTA_SCENE_WIDTH + AHEAD_PX
  let guard = 0

  while (state.nextNodeX < ahead && guard < MAX_NODES_PER_STEP) {
    guard += 1
    appendNode(state, config)
    events.nodesChanged = true
  }
}

function appendNode(state: CrestaState, config: CrestaConfig) {
  const progress = clamp((state.nextNodeX - CRESTA_BIKE_X) / config.difficultyDistancePx, 0, 1)
  const amplitude =
    lerp(config.amplitudeStart, config.amplitudeMax, progress) +
    (randomUnit(state) - 0.5) * config.amplitudeJitter
  const span =
    lerp(config.spanStart, config.spanMin, progress) + (randomUnit(state) - 0.5) * config.spanJitter

  let direction = state.nextDirection
  let y = state.nextNodeY + direction * amplitude

  if (y > CRESTA_TERRAIN_MAX_Y) {
    direction = -1
    y = state.nextNodeY + direction * amplitude
  } else if (y < CRESTA_TERRAIN_MIN_Y) {
    direction = 1
    y = state.nextNodeY + direction * amplitude
  }

  y = clamp(y, CRESTA_TERRAIN_MIN_Y, CRESTA_TERRAIN_MAX_Y)

  const node: CrestaNode = {
    id: state.nextNodeId,
    x: state.nextNodeX + Math.max(span, 1),
    y,
  }

  state.nodes.push(node)
  state.nextNodeId += 1
  state.nextNodeX = node.x
  state.nextNodeY = node.y
  state.nextDirection = direction === 1 ? -1 : 1
}

function removeNodes(state: CrestaState, events: CrestaEvents) {
  const cutoff = state.distancePx + CRESTA_BIKE_X - BEHIND_PX
  let keepFrom = 0

  for (let index = 0; index < state.nodes.length; index += 1) {
    if (state.nodes[index].x <= cutoff) keepFrom = index
  }

  if (keepFrom === 0) return

  state.nodes = state.nodes.slice(keepFrom)
  events.nodesChanged = true
}

function finish(state: CrestaState, events: CrestaEvents, reason: 'stall' | 'overspeed') {
  state.status = 'finished'
  events.finished = true
  events.failReason = reason
}

function randomUnit(state: CrestaState): number {
  state.rngState = nextSeed(state.rngState)
  return valueFromSeed(state.rngState)
}
