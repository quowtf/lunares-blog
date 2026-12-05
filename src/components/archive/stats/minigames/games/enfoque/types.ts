export type EnfoqueTarget = {
  x: number
  y: number
  radius: number
}

export type EnfoqueConfig = {
  /** Smallest radius reached by the filled pulse. */
  pulseMinRadius: number
  /** Largest radius reached by the filled pulse. */
  pulseMaxRadius: number
  /** Initial time for a full grow/shrink cycle. */
  pulsePeriodMs: number
  /** How much the cycle shortens after each hit. */
  pulsePeriodStepMs: number
  pulsePeriodMinMs: number
  targetMinRadius: number
  targetMaxRadius: number
  /** Initial pixel tolerance between both radii. */
  targetTolerance: number
  /** How much the tolerance shrinks after each hit. */
  toleranceStep: number
  toleranceMin: number
  /** Ignore extra taps so a double tap cannot spend two lives. */
  tapCooldownMs: number
  lives: number
  /** Keep the dashed target away from the filled pulse. */
  targetMinDistance: number
  /** Extra margin around the dashed target inside the scene. */
  scenePadding: number
}

export type EnfoqueState = {
  rngState: number
  elapsedMs: number
  /** Normalized pulse phase, 0..1. */
  pulsePhase: number
  pulseRadius: number
  target: EnfoqueTarget
  hits: number
  lives: number
  cooldownMs: number
  status: 'running' | 'finished'
}

export type EnfoqueEvents = {
  hit: boolean
  miss: boolean
  targetChanged: boolean
  livesChanged: boolean
  finished: boolean
}

export type EnfoqueSceneHandle = {
  render: (state: EnfoqueState) => void
}
