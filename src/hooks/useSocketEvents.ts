import { useEffect } from 'react'
import { getSocket } from '@/sockets/socket-client'
import { registerSocketHandlers } from '@/sockets/socket-handlers'
import { useLobbyStore } from '@/store/lobby-store'

/** Register all socket handlers for the lifetime of the component. */
export function useSocketEvents() {
  const connectionStatus = useLobbyStore(s => s.connectionStatus)

  useEffect(() => {
    if (connectionStatus !== 'connected') return

    let cleanup: (() => void) | null = null
    try {
      const socket = getSocket()
      cleanup = registerSocketHandlers(socket)
    } catch {
      // Socket not yet initialized — normal during startup
    }

    return () => { cleanup?.() }
  }, [connectionStatus])
}
