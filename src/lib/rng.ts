/** Mulberry32 seeded PRNG — fast, good statistical quality for poker simulations */
export class SeededRNG {
  private seed: number

  constructor(seed: number) {
    this.seed = seed >>> 0 // force unsigned 32-bit
  }

  /** Returns a float in [0, 1) */
  next(): number {
    this.seed = (this.seed + 0x6d2b79f5) >>> 0
    let t = Math.imul(this.seed ^ (this.seed >>> 15), 1 | this.seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000
  }

  /** Returns an integer in [min, max] inclusive */
  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min
  }

  /** Fisher-Yates shuffle — returns a new array, does not mutate the input */
  shuffle<T>(array: T[]): T[] {
    const result = [...array]
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1))
      ;[result[i], result[j]] = [result[j], result[i]]
    }
    return result
  }

  /** Clone the RNG at its current state for deterministic branching */
  clone(): SeededRNG {
    return new SeededRNG(this.seed)
  }
}

export function createRNG(seed?: number): SeededRNG {
  return new SeededRNG(seed ?? Math.floor(Math.random() * 0xffffffff))
}

export function randomSeed(): number {
  return Math.floor(Math.random() * 0xffffffff)
}
