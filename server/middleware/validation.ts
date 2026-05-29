import type { Socket } from 'socket.io'
import type { SocketData, ClientToServerEvents, ServerToClientEvents } from '../../src/types/socket-events'

type ServerSocket = Socket<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>

const ACTION_RATE_LIMIT_MS = 500
const MAX_RAISE_MULTIPLIER = 100

/** Validates and rate-limits incoming game actions. Returns error string or null. */
export function validateGameAction(
  socket: ServerSocket,
  action: { type: string; amount?: number; v: number },
): string | null {
  // Protocol version check
  if (action.v !== 1) return 'Unsupported protocol version'

  // Rate limit
  const now = Date.now()
  if (now - socket.data.lastActionAt < ACTION_RATE_LIMIT_MS) {
    return 'Action too fast — slow down'
  }
  socket.data.lastActionAt = now

  // Raise amount sanity check
  if (action.type === 'raise' && action.amount !== undefined) {
    if (action.amount <= 0) return 'Invalid raise amount'
    if (action.amount > MAX_RAISE_MULTIPLIER * 1_000_000) return 'Raise amount exceeds maximum'
  }

  // Valid action types
  const validTypes = ['fold', 'check', 'call', 'raise', 'all-in']
  if (!validTypes.includes(action.type)) return `Unknown action type: ${action.type}`

  return null
}

/** Returns an error string if the player is not in a lobby, or null. */
export function requireLobby(socket: ServerSocket): string | null {
  if (!socket.data.lobbyCode) return 'You are not in a lobby'
  return null
}

/** Returns an error string if the player is not the host, or null. */
export function requireHost(socket: ServerSocket, hostId: string): string | null {
  if (socket.data.playerId !== hostId) return 'Only the host can do this'
  return null
}
