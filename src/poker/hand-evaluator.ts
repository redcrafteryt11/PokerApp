import type { Card, HandRank, HandResult, Rank } from '@/types/card'
import { rankName } from '@/types/card'
import { createDeck, shuffleDeck } from './deck'
import type { SeededRNG } from '@/lib/rng'

// ─── Combinatorics ──────────────────────────────────────────────────────────

function combinations(cards: Card[], k: number): Card[][] {
  if (k === 0) return [[]]
  if (cards.length < k) return []
  const [first, ...rest] = cards
  const with_ = combinations(rest, k - 1).map(c => [first, ...c])
  const without = combinations(rest, k)
  return [...with_, ...without]
}

// ─── Single 5-card evaluation ────────────────────────────────────────────────

function rankGroups(ranks: number[]): Map<number, number> {
  const map = new Map<number, number>()
  for (const r of ranks) map.set(r, (map.get(r) ?? 0) + 1)
  return map
}

function isWheel(ranks: number[]): boolean {
  return ranks[0] === 14 && ranks[1] === 5 && ranks[2] === 4 && ranks[3] === 3 && ranks[4] === 2
}

function isStraightNormal(ranks: number[]): boolean {
  return ranks[0] - ranks[4] === 4 && new Set(ranks).size === 5
}

export function evaluateFive(cards: Card[]): HandResult {
  const sorted = [...cards].sort((a, b) => b.rank - a.rank)
  const ranks = sorted.map(c => c.rank)
  const suits = sorted.map(c => c.suit)

  const isFlush = suits.every(s => s === suits[0])
  const straight = isStraightNormal(ranks)
  const wheel = !straight && isWheel(ranks)
  const isStraight = straight || wheel
  const straightHigh: number = wheel ? 5 : ranks[0]

  // Royal flush check: A K Q J 10 same suit
  if (isFlush && straight && ranks[0] === 14 && ranks[1] === 13) {
    return { rank: 'royal-flush', rankValue: 9, tiebreakers: [14], bestFive: sorted, description: 'Royal Flush' }
  }

  if (isFlush && isStraight) {
    return {
      rank: 'straight-flush', rankValue: 8,
      tiebreakers: [straightHigh],
      bestFive: sorted,
      description: `Straight Flush, ${rankName(straightHigh as Rank)} high`,
    }
  }

  const groups = [...rankGroups(ranks).entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0])
  const [g0, g1] = groups

  if (g0[1] === 4) {
    return {
      rank: 'four-of-a-kind', rankValue: 7,
      tiebreakers: [g0[0], g1[0]],
      bestFive: sorted,
      description: `Four of a Kind, ${rankName(g0[0] as Rank)}s`,
    }
  }

  if (g0[1] === 3 && g1?.[1] === 2) {
    return {
      rank: 'full-house', rankValue: 6,
      tiebreakers: [g0[0], g1[0]],
      bestFive: sorted,
      description: `Full House, ${rankName(g0[0] as Rank)}s full of ${rankName(g1[0] as Rank)}s`,
    }
  }

  if (isFlush) {
    return {
      rank: 'flush', rankValue: 5,
      tiebreakers: ranks,
      bestFive: sorted,
      description: `Flush, ${rankName(ranks[0] as Rank)} high`,
    }
  }

  if (isStraight) {
    return {
      rank: 'straight', rankValue: 4,
      tiebreakers: [straightHigh],
      bestFive: sorted,
      description: `Straight, ${rankName(straightHigh as Rank)} high`,
    }
  }

  if (g0[1] === 3) {
    const kickers = ranks.filter(r => r !== g0[0])
    return {
      rank: 'three-of-a-kind', rankValue: 3,
      tiebreakers: [g0[0], ...kickers],
      bestFive: sorted,
      description: `Three of a Kind, ${rankName(g0[0] as Rank)}s`,
    }
  }

  if (g0[1] === 2 && g1?.[1] === 2) {
    const kicker = ranks.find(r => r !== g0[0] && r !== g1[0])!
    return {
      rank: 'two-pair', rankValue: 2,
      tiebreakers: [g0[0], g1[0], kicker],
      bestFive: sorted,
      description: `Two Pair, ${rankName(g0[0] as Rank)}s and ${rankName(g1[0] as Rank)}s`,
    }
  }

  if (g0[1] === 2) {
    const kickers = ranks.filter(r => r !== g0[0])
    return {
      rank: 'pair', rankValue: 1,
      tiebreakers: [g0[0], ...kickers],
      bestFive: sorted,
      description: `Pair of ${rankName(g0[0] as Rank)}s`,
    }
  }

  return {
    rank: 'high-card', rankValue: 0,
    tiebreakers: ranks,
    bestFive: sorted,
    description: `High Card, ${rankName(ranks[0] as Rank)}`,
  }
}

// ─── Best 5 from N cards ─────────────────────────────────────────────────────

export function evaluateHand(holeCards: Card[], communityCards: Card[]): HandResult {
  const all = [...holeCards, ...communityCards]
  if (all.length < 5) throw new Error(`Need ≥5 cards, got ${all.length}`)

  const combos = combinations(all, 5)
  let best: HandResult | null = null

  for (const combo of combos) {
    const result = evaluateFive(combo)
    if (!best || compareHands(result, best) > 0) best = result
  }

  return best!
}

// ─── Comparison ──────────────────────────────────────────────────────────────

/** >0 if a beats b, <0 if b beats a, 0 for exact tie */
export function compareHands(a: HandResult, b: HandResult): number {
  if (a.rankValue !== b.rankValue) return a.rankValue - b.rankValue

  for (let i = 0; i < Math.min(a.tiebreakers.length, b.tiebreakers.length); i++) {
    if (a.tiebreakers[i] !== b.tiebreakers[i]) return a.tiebreakers[i] - b.tiebreakers[i]
  }

  return 0
}

export function handRankLabel(rank: HandRank): string {
  const labels: Record<HandRank, string> = {
    'high-card': 'High Card',
    pair: 'Pair',
    'two-pair': 'Two Pair',
    'three-of-a-kind': 'Three of a Kind',
    straight: 'Straight',
    flush: 'Flush',
    'full-house': 'Full House',
    'four-of-a-kind': 'Four of a Kind',
    'straight-flush': 'Straight Flush',
    'royal-flush': 'Royal Flush',
  }
  return labels[rank]
}

// ─── Monte Carlo equity estimation ───────────────────────────────────────────

/**
 * Estimate win probability (0–1) via Monte Carlo simulation.
 * Used by Medium and Hard AI for decision-making.
 */
export function estimateHandStrength(
  holeCards: Card[],
  communityCards: Card[],
  numOpponents: number,
  iterations: number,
  rng?: SeededRNG,
): number {
  const knownIds = new Set([...holeCards, ...communityCards].map(c => c.id))
  const deck = createDeck().filter(c => !knownIds.has(c.id))

  let wins = 0

  for (let i = 0; i < iterations; i++) {
    const shuffled = rng ? rng.shuffle(deck) : shuffleDeck(deck)
    let idx = 0

    const boardNeeded = 5 - communityCards.length
    const board = [...communityCards, ...shuffled.slice(idx, idx + boardNeeded)]
    idx += boardNeeded

    const ourResult = evaluateHand(holeCards, board)
    let weWin = true

    for (let j = 0; j < numOpponents; j++) {
      const oppHole = shuffled.slice(idx, idx + 2)
      idx += 2
      if (oppHole.length < 2) break

      const oppResult = evaluateHand(oppHole, board)
      if (compareHands(oppResult, ourResult) > 0) {
        weWin = false
        break
      }
    }

    if (weWin) wins++
  }

  return wins / iterations
}
