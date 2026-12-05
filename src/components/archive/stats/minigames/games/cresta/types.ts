export type CrestaNode = {
  id: number
  /** World x. */
  x: number
  /** World y; grows downward. */
  y: number
}

export type CrestaConfig = {
  /** Acceleration while the input is held. */
  pedalAccel: number
  /** Deceleration while the input is released. */
  coastDrag: number
  /** How much slope (dy/dx) turns into acceleration. Positive = downhill. */
  slopeGravity: number
  startSpeed: number
  /** Lower bound of the safe speed window. */
  bandMin: number
  bandMaxStart: number
  bandMaxMin: number
  /** Distance to reach full difficulty. */
  difficultyDistancePx: number
  /** Vertical amplitude of each ridge segment. */
  amplitudeStart: number
  amplitudeMax: number
  amplitudeJitter: number
  /** Horizontal span of each ridge segment. */
  spanStart: number
  spanMin: number
  spanJitter: number
  /** Upper clamp for the speed value, above the safe window. */
  absoluteMaxSpeed: number
  finishDelayMs: number
}

export type CrestaState = {
  rngState: number
  elapsedMs: number
  /** Horizontal distance ridden, also the world scroll. */
  distancePx: number
  speed: number
  /** Terrain slope at the bike, dy/dx. Positive = downhill. */
  slope: number
  /** Terrain y at the bike, in world coordinates. */
  terrainY: number
  bandMin: number
  bandMax: number
  status: 'running' | 'finished'
  nodes: CrestaNode[]
  nextNodeId: number
  nextNodeX: number
  nextNodeY: number
  nextDirection: 1 | -1
}

export type CrestaFailReason = 'stall' | 'overspeed' | null

export type CrestaEvents = {
  nodesChanged: boolean
  finished: boolean
  failReason: CrestaFailReason
}

export type CrestaSceneHandle = {
  render: (state: CrestaState) => void
}
