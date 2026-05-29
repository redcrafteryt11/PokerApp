import type { Card, HandResult } from './card'
import type { Player, BetAction } from './player'

export type GamePhase =
  | 'idle'
  | 'dealing'
  | 'pre-flop'
  | 'flop'
  | 'turn'
  | 'river'
  | 'showdown'
  | 'round-over'

export type GameMode = 'local-ai' | 'online'

export interface Pot {
  amount: number
  /** Player IDs eligible to win this pot (excludes folded players) */
  eligiblePlayerIds: string[]
}

export interface GameAction {
  type: BetAction
  amount?: number
  playerId: string
  timestamp: number
  /** Protocol version for forward-compat */
  v: 1
}

export interface RoundWinner {
  playerId: string
  amount: number
  handResult?: HandResult
}

export interface RoundResult {
  winners: RoundWinner[]
  allHandResults: Array<{ playerId: string; handResult: HandResult }>
}

/** Every action appended to the hand log for replay/audit */
export interface ActionLogEntry {
  sequence: number
  phase: GamePhase
  action: GameAction
  potAfter: number
}

export interface GameState {
  phase: GamePhase
  mode: GameMode
  players: Player[]
  communityCards: Card[]
  /** Remaining deck — present in local games; empty in online (server owns the deck) */
  deck: Card[]
  pots: Pot[]
  currentPlayerIndex: number
  dealerIndex: number
  /** The current call amount — what each player must match to stay in */
  minBet: number
  bigBlind: number
  smallBlind: number
  lastRaiseAmount: number
  roundNumber: number
  lastAction: GameAction | null
  roundResult: RoundResult | null
  /** Blocks player input during deal animations */
  isAnimating: boolean
  actionLog: ActionLogEntry[]
  /** Seed for the RNG used this hand — enables deterministic replay */
  rngSeed: number
}

/** Message sent to AI Web Worker */
export interface AIWorkerMessage {
  type: 'compute'
  playerId: string
  gameState: GameState
  aiLevel: import('./player').AILevel
  seed: number
}

/** Response from AI Web Worker */
export interface AIWorkerResponse {
  type: 'decision'
  playerId: string
  decision: {
    action: BetAction
    amount?: number
  }
}
