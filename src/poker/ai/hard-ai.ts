import type { Player } from '@/types/player'
import type { GameState } from '@/types/game'
import type { SeededRNG } from '@/lib/rng'
import { createRNG } from '@/lib/rng'
import type { AIDecision } from './ai-player'
import { estimateHandStrength } from '../hand-evaluator'
import { totalPot } from '../game-engine'

/**
 * Hard AI: 200-iteration Monte Carlo + position awareness + bluffing + stack pressure.
 */
export function hardAI(player: Player, state: GameState, rng?: SeededRNG): AIDecision {
  const r = rng ?? createRNG()

  const activePlayers = state.players.filter(p => p.status !== 'folded' && p.status !== 'sitting-out')
  const opponents = activePlayers.filter(p => p.id !== player.id).length

  const strength = player.holeCards.length >= 2
    ? estimateHandStrength(player.holeCards, state.communityCards, opponents, 200, r)
    : 0.5

  const callAmount = state.minBet - player.currentBet
  const pot = totalPot(state.pots)
  const potOdds = pot > 0 ? callAmount / (pot + callAmount) : 0
  const canCheck = callAmount === 0
  const stackRatio = player.chips / (state.bigBlind * 20)

  // Position bonus: later seat = more aggressive
  const positionBonus = (player.seatIndex / Math.max(state.players.length - 1, 1)) * 0.08

  const effectiveStrength = Math.min(1, strength + positionBonus)

  // Bluff: 5% random semi-bluff with a weak hand when late position
  const isBluffing = r.next() < 0.05 && positionBonus > 0.04 && strength < 0.35

  const delay = r.nextInt(600, 1400)

  if (callAmount > player.chips) {
    return effectiveStrength > 0.38
      ? { action: 'all-in', delayMs: delay }
      : { action: 'fold', delayMs: delay }
  }

  if (canCheck) {
    if (isBluffing || effectiveStrength > 0.60) {
      const sizeFactor = isBluffing ? r.nextInt(2, 4) : r.nextInt(3, 6)
      const raise = Math.min(player.chips, state.minBet + state.bigBlind * sizeFactor)
      return { action: 'raise', amount: raise, delayMs: delay }
    }
    return { action: 'check', delayMs: delay }
  }

  // Short stack (<10 BB) → push or fold
  if (stackRatio < 0.5 && effectiveStrength > 0.50) {
    return { action: 'all-in', delayMs: delay }
  }
  if (stackRatio < 0.5) {
    return { action: 'fold', delayMs: delay }
  }

  const threshold = potOdds - 0.05
  if (effectiveStrength > threshold + 0.20 || isBluffing) {
    if (effectiveStrength > 0.72 || isBluffing) {
      const sizeFactor = r.nextInt(3, 7)
      const raise = Math.min(player.chips, state.minBet + state.bigBlind * sizeFactor)
      return { action: 'raise', amount: raise, delayMs: delay }
    }
    return { action: 'call', delayMs: delay }
  }

  if (effectiveStrength > threshold) {
    return { action: 'call', delayMs: delay }
  }

  return { action: 'fold', delayMs: delay }
}
