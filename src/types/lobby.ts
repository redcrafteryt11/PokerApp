export interface LobbyPlayer {
  id: string
  name: string
  isHost: boolean
  isReady: boolean
  socketId: string
}

export interface LobbySettings {
  startingChips: number
  bigBlind: number
  smallBlind: number
  maxPlayers: number
  turnTimeoutSeconds: number
}

export const DEFAULT_LOBBY_SETTINGS: LobbySettings = {
  startingChips: 1000,
  bigBlind: 20,
  smallBlind: 10,
  maxPlayers: 6,
  turnTimeoutSeconds: 30,
}

export interface Lobby {
  code: string
  hostId: string
  players: LobbyPlayer[]
  settings: LobbySettings
  status: 'waiting' | 'in-game' | 'finished'
  createdAt: number
}

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error'

export interface LobbyState {
  currentLobby: Lobby | null
  localPlayerId: string | null
  connectionStatus: ConnectionStatus
  errorMessage: string | null
}
