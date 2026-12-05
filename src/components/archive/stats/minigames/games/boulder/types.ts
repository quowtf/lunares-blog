export type BoulderHold = {
  id: number
  worldY: number
  reached: boolean
}

export type BoulderPhase = 'ready' | 'charging' | 'airborne' | 'falling' | 'finished'

export type BoulderConfig = {
  gravity: number
  /** Time needed to reach full charge. */
  chargeMaxMs: number
  minJumpVelocity: number
  maxJumpVelocity: number
  /** Vertical distance between holds. */
  gapMin: number
  gapMax: number
  gapJitter: number
  /** Initial px tolerance around the target hold. */
  toleranceStart: number
  toleranceMin: number
  /** Tolerance shrink per reached hold. */
  toleranceStep: number
  holdRadius: number
  targetRadius: number
  finishDelayMs: number
}

export type BoulderState = {
  rngState: number
  elapsedMs: number
  /** World translate: screenY = worldY + scroll. */
  scroll: number
  phase: BoulderPhase
  status: 'running' | 'finished'
  chargeMs: number
  /** Grip position in screen coordinates. The body hangs below it. */
  climberY: number
  velocityY: number
  /** Predicted apex height for the current jump. */
  peakHeight: number
  /** Whether the predicted apex falls inside the target tolerance. */
  willGrab: boolean
  currentId: number
  targetId: number
  nextHoldId: number
  gap: number
  targetTolerance: number
  reaches: number
  holds: BoulderHold[]
}

export type BoulderEvents = {
  holdsChanged: boolean
  grabbed: boolean
  missed: boolean
  finished: boolean
}

export type BoulderSceneHandle = {
  render: (state: BoulderState) => void
}
