import type { Lobby, LobbySettings } from './lobby'
import type { GameState, GameAction, RoundResult } from './game'

/** Increment when breaking changes are introduced */
export const PROTOCOL_VERSION = 1

export interface ClientToServerEvents {
  'lobby:create': (playerName: string, settings: Partial<LobbySettings>) => void
  'lobby:join': (code: string, playerName: string) => void
  'lobby:leave': () => void
  'lobby:ready': (isReady: boolean) => void
  'lobby:start-game': () => void
  'lobby:update-settings': (settings: Partial<LobbySettings>) => void
  'game:action': (action: { type: GameAction['type']; amount?: number; v: 1 }) => void
  'game:request-state': () => void
  'ping': () => void
}

export interface ServerToClientEvents {
  'lobby:updated': (lobby: Lobby) => void
  'lobby:error': (message: string) => void
  'lobby:kicked': (reason: string) => void
  'game:state-update': (state: GameState) => void
  'game:player-action': (action: GameAction) => void
  'game:round-over': (result: RoundResult | null) => void
  'player:connected': (socketId: string) => void
  'player:disconnected': (socketId: string) => void
  'pong': (latencyMs: number) => void
  'error': (message: string) => void
}

/** Data stored per socket on the server */
export interface SocketData {
  playerId: string
  playerName: string
  lobbyCode: string | null
  connectedAt: number
  lastActionAt: number
}
