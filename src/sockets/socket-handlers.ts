import type { TypedSocket } from './socket-client'
import { useLobbyStore } from '@/store/lobby-store'
import { useGameStore } from '@/store/game-store'
import { useUIStore } from '@/store/ui-store'
import { createLogger } from '@/lib/logger'
import type { Lobby } from '@/types/lobby'
import type { GameState, GameAction, RoundResult } from '@/types/game'

const log = createLogger('SocketHandlers')

/** Registers all server → client event handlers. Returns a cleanup function. */
export function registerSocketHandlers(socket: TypedSocket): () => void {
  function onLobbyUpdated(lobby: Lobby) {
    log.debug('lobby:updated', lobby.code)
    useLobbyStore.getState().setLobby(lobby)
  }

  function onLobbyError(message: string) {
    log.warn('lobby:error', message)
    useLobbyStore.getState().setError(message)
    useUIStore.getState().addToast({ message, type: 'error' })
  }

  function onLobbyKicked(reason: string) {
    log.warn('lobby:kicked', reason)
    useLobbyStore.getState().clearLobby()
    useUIStore.getState().setPage('main-menu')
    useUIStore.getState().addToast({ message: `Removed from lobby: ${reason}`, type: 'error' })
  }

  function onGameStateUpdate(state: GameState) {
    log.debug('game:state-update', state.phase)
    useGameStore.getState().receiveServerUpdate(state)
  }

  function onGamePlayerAction(action: GameAction) {
    log.debug('game:player-action', action.type)
  }

  function onGameRoundOver(result: RoundResult | null) {
    log.info('game:round-over')
    useUIStore.getState().setWinnerBannerVisible(true)
  }

  function onPlayerDisconnected(socketId: string) {
    log.warn('player:disconnected', socketId)
    useUIStore.getState().addToast({ message: 'A player disconnected', type: 'info' })
  }

  function onError(message: string) {
    log.error('server error', message)
    useUIStore.getState().addToast({ message, type: 'error' })
  }

  socket.on('lobby:updated', onLobbyUpdated)
  socket.on('lobby:error', onLobbyError)
  socket.on('lobby:kicked', onLobbyKicked)
  socket.on('game:state-update', onGameStateUpdate)
  socket.on('game:player-action', onGamePlayerAction)
  socket.on('game:round-over', onGameRoundOver)
  socket.on('player:disconnected', onPlayerDisconnected)
  socket.on('error', onError)

  return () => {
    socket.off('lobby:updated', onLobbyUpdated)
    socket.off('lobby:error', onLobbyError)
    socket.off('lobby:kicked', onLobbyKicked)
    socket.off('game:state-update', onGameStateUpdate)
    socket.off('game:player-action', onGamePlayerAction)
    socket.off('game:round-over', onGameRoundOver)
    socket.off('player:disconnected', onPlayerDisconnected)
    socket.off('error', onError)
  }
}
