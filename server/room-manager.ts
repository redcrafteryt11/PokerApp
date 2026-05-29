import type { Server, Socket } from 'socket.io'
import type { ClientToServerEvents, ServerToClientEvents, SocketData } from '../src/types/socket-events'
import type { Lobby, LobbyPlayer, LobbySettings } from '../src/types/lobby'
import type { GameState } from '../src/types/game'
import { DEFAULT_LOBBY_SETTINGS } from '../src/types/lobby'
import { createInitialGameState, applyAction, startNewHand } from '../src/poker/game-engine'
import { projectStateForPlayer } from './game-state-sync'
import { nanoid } from 'nanoid'

type IO = Server<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>
type ServerSocket = Socket<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>

export class RoomManager {
  private lobbies = new Map<string, Lobby>()
  private gameStates = new Map<string, GameState>()
  private socketToLobby = new Map<string, string>()

  constructor(private io: IO) {}

  private generateCode(): string {
    return nanoid(6).toUpperCase()
  }

  private getLobbyForSocket(socketId: string): Lobby | null {
    const code = this.socketToLobby.get(socketId)
    if (!code) return null
    return this.lobbies.get(code) ?? null
  }

  createLobby(socket: ServerSocket, playerName: string, settings: Partial<LobbySettings>): Lobby {
    const code = this.generateCode()
    const player: LobbyPlayer = {
      id: socket.id,
      name: playerName.slice(0, 20) || 'Player',
      isHost: true,
      isReady: true,
      socketId: socket.id,
    }
    const lobby: Lobby = {
      code,
      hostId: socket.id,
      players: [player],
      settings: { ...DEFAULT_LOBBY_SETTINGS, ...settings },
      status: 'waiting',
      createdAt: Date.now(),
    }
    this.lobbies.set(code, lobby)
    this.socketToLobby.set(socket.id, code)
    socket.data.playerId = socket.id
    socket.data.playerName = player.name
    socket.data.lobbyCode = code
    socket.join(code)
    return lobby
  }

  joinLobby(
    socket: ServerSocket,
    code: string,
    playerName: string,
  ): { success: true; lobby: Lobby } | { success: false; error: string } {
    const lobby = this.lobbies.get(code)
    if (!lobby) return { success: false, error: 'Lobby not found' }
    if (lobby.status !== 'waiting') return { success: false, error: 'Game already in progress' }
    if (lobby.players.length >= lobby.settings.maxPlayers) return { success: false, error: 'Lobby is full' }
    if (lobby.players.some(p => p.socketId === socket.id)) return { success: false, error: 'Already in this lobby' }

    const player: LobbyPlayer = {
      id: socket.id,
      name: playerName.slice(0, 20) || 'Player',
      isHost: false,
      isReady: false,
      socketId: socket.id,
    }

    const updated = { ...lobby, players: [...lobby.players, player] }
    this.lobbies.set(code, updated)
    this.socketToLobby.set(socket.id, code)
    socket.data.playerId = socket.id
    socket.data.playerName = player.name
    socket.data.lobbyCode = code
    socket.join(code)

    return { success: true, lobby: updated }
  }

  setReady(socketId: string, isReady: boolean): Lobby | null {
    const lobby = this.getLobbyForSocket(socketId)
    if (!lobby) return null
    const updated = {
      ...lobby,
      players: lobby.players.map(p => p.socketId === socketId ? { ...p, isReady } : p),
    }
    this.lobbies.set(lobby.code, updated)
    return updated
  }

  startGame(socketId: string): { success: true; lobby: Lobby; initialState: GameState } | { success: false; error: string } {
    const lobby = this.getLobbyForSocket(socketId)
    if (!lobby) return { success: false, error: 'Not in a lobby' }
    if (lobby.hostId !== socketId) return { success: false, error: 'Only the host can start' }
    if (lobby.players.length < 2) return { success: false, error: 'Need at least 2 players' }

    const updatedLobby = { ...lobby, status: 'in-game' as const }
    this.lobbies.set(lobby.code, updatedLobby)

    const humanName = lobby.players[0].name
    const initialState = createInitialGameState(humanName, lobby.players.length - 1, 'easy', lobby.settings.startingChips, lobby.settings.bigBlind)

    // Assign socket IDs to players
    const stateWithIds = {
      ...initialState,
      players: initialState.players.map((p, i) => ({
        ...p,
        id: lobby.players[i]?.socketId ?? p.id,
        name: lobby.players[i]?.name ?? p.name,
        socketId: lobby.players[i]?.socketId,
        isLocalPlayer: false,
        isAI: false,
      })),
    }

    this.gameStates.set(lobby.code, stateWithIds)
    return { success: true, lobby: updatedLobby, initialState: stateWithIds }
  }

  applyPlayerAction(
    socketId: string,
    rawAction: { type: string; amount?: number; v: number },
  ): { lobbyCode: string; newState: GameState } | null {
    const code = this.socketToLobby.get(socketId)
    if (!code) return null

    const state = this.gameStates.get(code)
    if (!state) return null

    const currentPlayer = state.players[state.currentPlayerIndex]
    if (currentPlayer?.socketId !== socketId && currentPlayer?.id !== socketId) {
      return null // not this player's turn
    }

    const action = {
      type: rawAction.type as import('../src/types/player').BetAction,
      amount: rawAction.amount,
      playerId: socketId,
      timestamp: Date.now(),
      v: 1 as const,
    }

    const newState = applyAction(state, action)
    this.gameStates.set(code, newState)

    return { lobbyCode: code, newState }
  }

  /** Broadcast state to each player with their cards visible, opponents hidden */
  broadcastGameState(code: string): void {
    const state = this.gameStates.get(code)
    const lobby = this.lobbies.get(code)
    if (!state || !lobby) return

    for (const player of lobby.players) {
      const projected = projectStateForPlayer(state, player.socketId)
      this.io.to(player.socketId).emit('game:state-update', projected)
    }
  }

  handleDisconnect(socketId: string): Lobby | null {
    const lobby = this.getLobbyForSocket(socketId)
    if (!lobby) return null

    const updated = {
      ...lobby,
      players: lobby.players.filter(p => p.socketId !== socketId),
    }

    if (updated.players.length === 0) {
      this.lobbies.delete(lobby.code)
      this.gameStates.delete(lobby.code)
    } else {
      // Transfer host if needed
      if (lobby.hostId === socketId && updated.players.length > 0) {
        updated.players[0].isHost = true
        updated.hostId = updated.players[0].socketId
      }
      this.lobbies.set(lobby.code, updated)
    }

    this.socketToLobby.delete(socketId)
    return updated.players.length > 0 ? updated : null
  }
}
