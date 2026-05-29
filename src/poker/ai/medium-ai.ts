import type { Player } from '@/types/player'
import type { GameState } from '@/types/game'
import type { SeededRNG } from '@/lib/rng'
import { createRNG } from '@/lib/rng'
import type { AIDecision } from './ai-player'
import { estimateHandStrength } from '../hand-evaluator'
import { totalPot } from '../game-engine'

/**
 * Medium AI: uses Monte Carlo hand-strength estimation (50 iterations).
 * Understands basic pot odds but ignores position and opponent tendencies.
 */
export function mediumAI(player: Player, state: GameState, rng?: SeededRNG): AIDecision {
  const r = rng ?? createRNG()
  const opponents = state.players.filter(p => p.id !== player.id && p.status !== 'folded').length

  const strength = player.holeCards.length >= 2
    ? estimateHandStrength(player.holeCards, state.communityCards, opponents, 50, r)
    : 0.5

  const callAmount = state.minBet - player.currentBet
  const pot = totalPot(state.pots)
  const potOdds = pot > 0 ? callAmount / (pot + callAmount) : 0
  const canCheck = callAmount === 0

  const delay = r.nextInt(400, 1000)

  // Can't afford call → go all-in with decent hand, else fold
  if (callAmount > player.chips) {
    return strength > 0.45
      ? { action: 'all-in', delayMs: delay }
      : { action: 'fold', delayMs: delay }
  }

  if (canCheck) {
    if (strength > 0.65) {
      const raise = Math.min(player.chips, state.minBet + state.bigBlind * r.nextInt(2, 4))
      return { action: 'raise', amount: raise, delayMs: delay }
    }
    return { action: 'check', delayMs: delay }
  }

  if (strength > potOdds + 0.15) {
    if (strength > 0.70) {
      const raise = Math.min(player.chips, state.minBet + state.bigBlind * r.nextInt(2, 5))
      return { action: 'raise', amount: raise, delayMs: delay }
    }
    return { action: 'call', delayMs: delay }
  }

  if (strength > potOdds) {
    return { action: 'call', delayMs: delay }
  }

  return { action: 'fold', delayMs: delay }
}
