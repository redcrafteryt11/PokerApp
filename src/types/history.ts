import type { GameState, ActionLogEntry } from './game'
import type { HandResult } from './card'

/** Complete record of one hand — enables replay and anti-cheat audit */
export interface HandHistory {
  handId: string
  sessionId: string
  startedAt: number
  endedAt: number
  rngSeed: number
  /** State snapshot at the start of the hand */
  initialState: GameState
  actions: ActionLogEntry[]
  finalState: GameState
  summary: HandSummary
}

export interface HandSummary {
  winnerId: string
  winnerName: string
  potAmount: number
  handResult?: HandResult
  roundNumber: number
  playerCount: number
}

/** Ordered list of hand IDs for a session */
export interface SessionHistory {
  sessionId: string
  handIds: string[]
  startedAt: number
}
