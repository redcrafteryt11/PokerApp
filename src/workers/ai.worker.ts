/**
 * AI Web Worker — runs Monte Carlo simulations off the main thread.
 * Keeps the UI and animations smooth during Hard AI computation.
 */
import type { AIWorkerMessage, AIWorkerResponse } from '@/types/game'
import { getAIDecision } from '@/poker/ai/ai-player'
import { createRNG } from '@/lib/rng'

self.onmessage = (event: MessageEvent<AIWorkerMessage>) => {
  const { playerId, gameState, aiLevel, seed } = event.data
  const player = gameState.players.find(p => p.id === playerId)

  if (!player) {
    console.error('[AIWorker] Player not found:', playerId)
    return
  }

  const rng = createRNG(seed)
  const decision = getAIDecision(player, gameState, aiLevel, rng)

  const response: AIWorkerResponse = {
    type: 'decision',
    playerId,
    decision: { action: decision.action, amount: decision.amount },
  }

  self.postMessage(response)
}
