import type { GameState } from '../src/types/game'

/**
 * Redact hole cards for players other than `forPlayerId`.
 * Called before every game:state-update broadcast so each client
 * only sees their own cards until showdown.
 */
export function projectStateForPlayer(state: GameState, forPlayerId: string): GameState {
  return {
    ...state,
    // Never expose the remaining deck to clients
    deck: [],
    players: state.players.map(p => {
      if (p.id === forPlayerId) return p
      // At showdown, show revealed cards; otherwise hide
      if (p.holeCardsRevealed) return p
      return { ...p, holeCards: [] }
    }),
  }
}
