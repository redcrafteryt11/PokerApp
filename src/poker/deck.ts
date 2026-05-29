import type { Card, Rank, Suit } from '@/types/card'
import { createRNG, type SeededRNG } from '@/lib/rng'

const SUITS: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs']
const RANKS: Rank[] = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]

export function createDeck(): Card[] {
  const deck: Card[] = []
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ rank, suit, id: `${rank}-${suit}` })
    }
  }
  return deck
}

/** Shuffle using a provided seeded RNG for deterministic replay, or a random one */
export function shuffleDeck(deck: Card[], rng?: SeededRNG): Card[] {
  const r = rng ?? createRNG()
  return r.shuffle(deck)
}

export interface DealResult {
  cards: Card[]
  remainingDeck: Card[]
}

/** Pull `count` cards from the front of the deck */
export function dealCards(deck: Card[], count: number): DealResult {
  if (deck.length < count) {
    throw new Error(`Cannot deal ${count} cards from a deck of ${deck.length}`)
  }
  return {
    cards: deck.slice(0, count),
    remainingDeck: deck.slice(count),
  }
}

export function cardById(id: string): Card {
  const [rankStr, ...suitParts] = id.split('-')
  return {
    rank: Number(rankStr) as Rank,
    suit: suitParts.join('-') as Suit,
    id,
  }
}
