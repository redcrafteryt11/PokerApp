import type { Card } from './card'

export type PlayerStatus = 'active' | 'folded' | 'all-in' | 'sitting-out' | 'waiting'

export type AILevel = 'easy' | 'medium' | 'hard'

export interface Player {
  id: string
  name: string
  chips: number
  holeCards: Card[]
  holeCardsRevealed: boolean
  status: PlayerStatus
  /** Amount bet in the current betting round */
  currentBet: number
  /** Cumulative amount bet this entire hand — used for side-pot calculation */
  totalBetThisHand: number
  isDealer: boolean
  isSmallBlind: boolean
  isBigBlind: boolean
  seatIndex: number
  isAI: boolean
  aiLevel?: AILevel
  /** True for the human sitting at this machine */
  isLocalPlayer: boolean
  socketId?: string
  /** Timestamp of last action — used for turn timer */
  lastActionAt?: number
}

export type BetAction = 'fold' | 'check' | 'call' | 'raise' | 'all-in'
