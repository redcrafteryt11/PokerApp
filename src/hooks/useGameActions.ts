import { useCallback } from 'react'
import { useGameStore } from '@/store/game-store'
import { useLobbyStore } from '@/store/lobby-store'
import { getSocket, isConnected } from '@/sockets/socket-client'
import type { BetAction } from '@/types/player'
import { PROTOCOL_VERSION } from '@/types/socket-events'
import { createLogger } from '@/lib/logger'

const log = createLogger('useGameActions')

export function useGameActions() {
  const mode = useGameStore(s => s.mode)
  const applyAction = useGameStore(s => s.applyAction)
  const localPlayerId = useLobbyStore(s => s.localPlayerId)

  const sendAction = useCallback((type: BetAction, amount?: number) => {
    const playerId = mode === 'online' ? (localPlayerId ?? 'human') : 'human'
    const action = { type, amount, playerId, timestamp: Date.now(), v: PROTOCOL_VERSION as 1 }

    if (mode === 'online' && isConnected()) {
      log.debug('Sending action to server', type)
      getSocket().emit('game:action', { type, amount, v: PROTOCOL_VERSION as 1 })
    } else {
      applyAction(action)
    }
  }, [mode, applyAction, localPlayerId])

  return {
    fold:   () => sendAction('fold'),
    check:  () => sendAction('check'),
    call:   () => sendAction('call'),
    raise:  (amount: number) => sendAction('raise', amount),
    allIn:  () => sendAction('all-in'),
  }
}
