import { create } from 'zustand'
import type { Lobby, ConnectionStatus } from '@/types/lobby'

interface LobbyStore {
  currentLobby: Lobby | null
  localPlayerId: string | null
  connectionStatus: ConnectionStatus
  errorMessage: string | null

  setLobby: (lobby: Lobby) => void
  setLocalPlayerId: (id: string) => void
  setConnectionStatus: (status: ConnectionStatus) => void
  setError: (message: string | null) => void
  clearLobby: () => void
}

export const useLobbyStore = create<LobbyStore>()((set) => ({
  currentLobby: null,
  localPlayerId: null,
  connectionStatus: 'disconnected',
  errorMessage: null,

  setLobby: (lobby) => set({ currentLobby: lobby, errorMessage: null }),
  setLocalPlayerId: (id) => set({ localPlayerId: id }),
  setConnectionStatus: (status) => set({ connectionStatus: status }),
  setError: (message) => set({ errorMessage: message }),
  clearLobby: () => set({ currentLobby: null, localPlayerId: null }),
}))
