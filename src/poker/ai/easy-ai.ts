import type { Player } from '@/types/player'
import type { GameState } from '@/types/game'
import type { SeededRNG } from '@/lib/rng'
import { createRNG } from '@/lib/rng'
import type { AIDecision } from './ai-player'
import { totalPot } from '../game-engine'

/**
 * Easy AI: purely random with a bias toward calling.
 * No hand-strength evaluation — acts like a loose-passive fish.
 */
export function easyAI(player: Player, state: GameState, rng?: SeededRNG): AIDecision {
  const r = rng ?? createRNG()
  const roll = r.next()
  const canCheck = player.currentBet === state.minBet
  const callAmount = state.minBet - player.currentBet

  // Can't afford to call → go all-in or fold
  if (callAmount > player.chips) {
    return roll > 0.4
      ? { action: 'all-in', delayMs: r.nextInt(300, 700) }
      : { action: 'fold', delayMs: r.nextInt(200, 600) }
  }

  if (canCheck) {
    // 15% small raise, 85% check
    if (roll < 0.15) {
      const raise = Math.min(player.chips, state.minBet + state.bigBlind * r.nextInt(1, 3))
      return { action: 'raise', amount: raise, delayMs: r.nextInt(400, 900) }
    }
    return { action: 'check', delayMs: r.nextInt(300, 700) }
  }

  // 20% fold, 60% call, 20% small raise
  if (roll < 0.20) return { action: 'fold', delayMs: r.nextInt(200, 600) }
  if (roll < 0.80) return { action: 'call', delayMs: r.nextInt(300, 800) }

  const raise = Math.min(player.chips, state.minBet + state.bigBlind * r.nextInt(1, 2))
  return { action: 'raise', amount: raise, delayMs: r.nextInt(400, 900) }
}
