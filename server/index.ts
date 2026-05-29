import express from 'express'
import { createServer } from 'http'
import { Server } from 'socket.io'
import type { ClientToServerEvents, ServerToClientEvents, SocketData } from '../src/types/socket-events'
import { RoomManager } from './room-manager'
import { validateGameAction, requireLobby, requireHost } from './middleware/validation'
import { createLogger } from '../src/lib/logger'

// Server-side logger (node-safe: uses process.env instead of import.meta.env)
function serverLog(level: 'info' | 'warn' | 'error', ctx: string, msg: string, data?: unknown) {
  const prefix = `[${ctx}]`
  if (data !== undefined) console[level](prefix, msg, data)
  else console[level](prefix, msg)
}

const log = {
  info:  (msg: string, data?: unknown) => serverLog('info', 'Server', msg, data),
  warn:  (msg: string, data?: unknown) => serverLog('warn', 'Server', msg, data),
  error: (msg: string, data?: unknown) => serverLog('error', 'Server', msg, data),
}

const app = express()
app.use(express.json())
app.get('/health', (_req, res) => res.json({ ok: true, ts: Date.now() }))

const httpServer = createServer(app)
const io = new Server<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>(httpServer, {
  cors: { origin: true, methods: ['GET', 'POST'] },
  pingInterval: 10000,
  pingTimeout: 5000,
})

const roomManager = new RoomManager(io)

io.on('connection', (socket) => {
  log.info('Client connected', socket.id)
  socket.data.connectedAt = Date.now()
  socket.data.lastActionAt = 0
  socket.data.lobbyCode = null

  socket.on('lobby:create', (playerName, settings) => {
    const lobby = roomManager.createLobby(socket, playerName, settings)
    socket.emit('lobby:updated', lobby)
    log.info('Lobby created', { code: lobby.code, host: playerName })
  })

  socket.on('lobby:join', (code, playerName) => {
    const result = roomManager.joinLobby(socket, code, playerName)
    if (!result.success) {
      socket.emit('lobby:error', result.error)
      return
    }
    io.to(code).emit('lobby:updated', result.lobby)
    log.info('Player joined', { code, player: playerName })
  })

  socket.on('lobby:leave', () => {
    const err = requireLobby(socket)
    if (err) { socket.emit('lobby:error', err); return }
    const code = socket.data.lobbyCode!
    socket.leave(code)
    socket.data.lobbyCode = null
    const lobby = roomManager.handleDisconnect(socket.id)
    if (lobby) io.to(code).emit('lobby:updated', lobby)
  })

  socket.on('lobby:ready', (isReady) => {
    const err = requireLobby(socket)
    if (err) { socket.emit('lobby:error', err); return }
    const lobby = roomManager.setReady(socket.id, isReady)
    if (lobby) io.to(lobby.code).emit('lobby:updated', lobby)
  })

  socket.on('lobby:start-game', () => {
    const err = requireLobby(socket)
    if (err) { socket.emit('lobby:error', err); return }
    const result = roomManager.startGame(socket.id)
    if (!result.success) {
      socket.emit('lobby:error', result.error)
      return
    }
    io.to(result.lobby.code).emit('lobby:updated', result.lobby)
    roomManager.broadcastGameState(result.lobby.code)
    log.info('Game started', { code: result.lobby.code })
  })

  socket.on('game:action', (rawAction) => {
    const lobbyErr = requireLobby(socket)
    if (lobbyErr) { socket.emit('error', lobbyErr); return }

    const validErr = validateGameAction(socket, rawAction)
    if (validErr) { socket.emit('error', validErr); return }

    const result = roomManager.applyPlayerAction(socket.id, rawAction)
    if (!result) return

    roomManager.broadcastGameState(result.lobbyCode)

    if (result.newState.phase === 'round-over' && result.newState.roundResult) {
      io.to(result.lobbyCode).emit('game:round-over', result.newState.roundResult)
    }
  })

  socket.on('ping', () => {
    socket.emit('pong', Date.now() - socket.data.connectedAt)
  })

  socket.on('disconnect', (reason) => {
    log.warn('Client disconnected', { id: socket.id, reason })
    const lobby = roomManager.handleDisconnect(socket.id)
    if (lobby) {
      io.to(lobby.code).emit('player:disconnected', socket.id)
      io.to(lobby.code).emit('lobby:updated', lobby)
    }
  })
})

const PORT = Number(process.env['PORT'] ?? 3001)
httpServer.listen(PORT, () => {
  log.info(`Socket.IO server listening on port ${PORT}`)
})

export { httpServer }
