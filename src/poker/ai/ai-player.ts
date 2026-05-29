import type { Player, AILevel } from '@/types/player'
import type { GameState } from '@/types/game'
import type { BetAction } from '@/types/player'
import type { SeededRNG } from '@/lib/rng'
import { easyAI } from './easy-ai'
import { mediumAI } from './medium-ai'
import { hardAI } from './hard-ai'

export interface AIDecision {
  action: BetAction
  amount?: number
  /** Simulated thinking delay in ms — applied in GameController, not here */
  delayMs: number
}

export function getAIDecision(
  player: Player,
  state: GameState,
  level: AILevel,
  rng?: SeededRNG,
): AIDecision {
  switch (level) {
    case 'easy':   return easyAI(player, state, rng)
    case 'medium': return mediumAI(player, state, rng)
    case 'hard':   return hardAI(player, state, rng)
  }
}
