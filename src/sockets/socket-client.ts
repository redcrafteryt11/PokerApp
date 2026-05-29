import { io, type Socket } from 'socket.io-client'
import type { ClientToServerEvents, ServerToClientEvents } from '@/types/socket-events'
import { createLogger } from '@/lib/logger'

export type TypedSocket = Socket<ServerToClientEvents, ClientToServerEvents>

const log = createLogger('SocketClient')

let socket: TypedSocket | null = null

export function getSocket(): TypedSocket {
  if (!socket) throw new Error('Socket not initialized — call connectSocket() first')
  return socket
}

export function connectSocket(serverUrl: string): TypedSocket {
  if (socket?.connected) {
    log.debug('Reusing existing socket connection')
    return socket
  }

  log.info('Connecting to server', serverUrl)

  socket = io(serverUrl, {
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    timeout: 10000,
  })

  socket.on('connect', () => log.info('Connected', socket?.id))
  socket.on('disconnect', (reason) => log.warn('Disconnected', reason))
  socket.on('connect_error', (err) => log.error('Connection error', err.message))

  return socket
}

export function disconnectSocket(): void {
  if (socket) {
    log.info('Disconnecting socket')
    socket.disconnect()
    socket = null
  }
}

export function isConnected(): boolean {
  return socket?.connected ?? false
}
