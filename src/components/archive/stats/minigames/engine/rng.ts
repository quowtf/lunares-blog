/** Small deterministic PRNG helpers. No global state, no Math.random. */

export function createSeed(seed = Date.now()): number {
  return seed >>> 0
}

export function nextSeed(seed: number): number {
  return (Math.imul(seed, 1664525) + 1013904223) >>> 0
}

export function valueFromSeed(seed: number): number {
  return seed / 4294967296
}
