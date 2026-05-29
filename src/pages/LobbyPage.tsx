import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/shared/Button'
import { Input } from '@/components/shared/Input'
import { useUIStore } from '@/store/ui-store'
import { useLobbyStore } from '@/store/lobby-store'
import { useSettingsStore } from '@/store/settings-store'
import { useSocketEvents } from '@/hooks/useSocketEvents'
import { connectSocket, disconnectSocket, getSocket } from '@/sockets/socket-client'
import type { Lobby } from '@/types/lobby'

function LobbyRoom({ lobby }: { lobby: Lobby }) {
  const localPlayerId = useLobbyStore(s => s.localPlayerId)
  const isHost = lobby.hostId === localPlayerId
  const setPage = useUIStore(s => s.setPage)

  function startGame() {
    getSocket().emit('lobby:start-game')
  }

  function readyUp(isReady: boolean) {
    getSocket().emit('lobby:ready', isReady)
  }

  const localPlayer = lobby.players.find(p => p.id === localPlayerId)
  const allReady = lobby.players.every(p => p.isReady || p.isHost)

  return (
    <div className="flex flex-col gap-6 w-full max-w-sm">
      {/* Lobby code */}
      <div className="flex flex-col items-center gap-2">
        <p className="text-xs text-gray-500 tracking-widest uppercase">Lobby Code</p>
        <p className="text-4xl font-mono font-semibold text-white tracking-[0.3em]">{lobby.code}</p>
        <button
          onClick={() => navigator.clipboard.writeText(lobby.code)}
          className="text-xs text-gray-600 hover:text-white transition-colors"
        >
          Copy
        </button>
      </div>

      {/* Player list */}
      <div className="flex flex-col gap-2">
        {lobby.players.map(p => (
          <div
            key={p.id}
            className="flex items-center justify-between px-4 py-3 bg-[#111] border border-[#1a1a1a] rounded-xl"
          >
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-[#1a1a1a] border border-[#2a2a2a] flex items-center justify-center text-xs text-gray-400">
                {p.name.slice(0, 2).toUpperCase()}
              </div>
              <span className="text-sm text-gray-200">{p.name}</span>
              {p.isHost && <span className="text-[10px] text-gray-500 border border-[#2a2a2a] rounded px-1">HOST</span>}
            </div>
            <div className={`w-2 h-2 rounded-full ${p.isReady || p.isHost ? 'bg-green-500' : 'bg-[#2a2a2a]'}`} />
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-2">
        {!isHost && (
          <Button
            variant={localPlayer?.isReady ? 'danger' : 'primary'}
            onClick={() => readyUp(!localPlayer?.isReady)}
          >
            {localPlayer?.isReady ? 'Not Ready' : 'Ready'}
          </Button>
        )}
        {isHost && (
          <Button variant="primary" disabled={!allReady || lobby.players.length < 2} onClick={startGame}>
            Start Game
          </Button>
        )}
        <Button variant="ghost" onClick={() => { getSocket().emit('lobby:leave'); setPage('lobby') }}>
          Leave Lobby
        </Button>
      </div>
    </div>
  )
}

function JoinOrCreateView() {
  const [playerName, setPlayerName] = useState(useSettingsStore.getState().playerName)
  const [lobbyCode, setLobbyCode] = useState('')
  const [mode, setMode] = useState<'choose' | 'join'>('choose')
  const [loading, setLoading] = useState(false)
  const serverUrl = useSettingsStore(s => s.serverUrl)
  const connectionStatus = useLobbyStore(s => s.connectionStatus)
  const setConnectionStatus = useLobbyStore(s => s.setConnectionStatus)
  const setLocalPlayerId = useLobbyStore(s => s.setLocalPlayerId)
  const error = useLobbyStore(s => s.errorMessage)

  function connect(then: () => void) {
    if (connectionStatus === 'connected') { then(); return }
    setConnectionStatus('connecting')
    setLoading(true)
    const socket = connectSocket(serverUrl)
    socket.once('connect', () => {
      setConnectionStatus('connected')
      setLocalPlayerId(socket.id ?? '')
      setLoading(false)
      then()
    })
    socket.once('connect_error', () => {
      setConnectionStatus('error')
      setLoading(false)
    })
  }

  function handleCreate() {
    connect(() => getSocket().emit('lobby:create', playerName.trim() || 'Player', {}))
  }

  function handleJoin() {
    if (!lobbyCode.trim()) return
    connect(() => getSocket().emit('lobby:join', lobbyCode.trim().toUpperCase(), playerName.trim() || 'Player'))
  }

  return (
    <div className="flex flex-col gap-5 w-full max-w-xs">
      <Input
        label="Your name"
        value={playerName}
        onChange={e => setPlayerName(e.target.value)}
        maxLength={20}
      />

      {error && <p className="text-xs text-red-400 text-center">{error}</p>}

      <AnimatePresence mode="wait">
        {mode === 'choose' ? (
          <motion.div key="choose" className="flex flex-col gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Button variant="primary" loading={loading} onClick={handleCreate}>Create Lobby</Button>
            <Button variant="secondary" onClick={() => setMode('join')}>Join with Code</Button>
          </motion.div>
        ) : (
          <motion.div key="join" className="flex flex-col gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Input
              label="Lobby code"
              value={lobbyCode}
              onChange={e => setLobbyCode(e.target.value.toUpperCase())}
              maxLength={6}
              placeholder="XXXXXX"
              autoFocus
            />
            <Button variant="primary" loading={loading} onClick={handleJoin}>Join</Button>
            <Button variant="ghost" onClick={() => setMode('choose')}>Back</Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function LobbyPage() {
  const setPage = useUIStore(s => s.setPage)
  const currentLobby = useLobbyStore(s => s.currentLobby)
  const gamePhase = currentLobby?.status

  useSocketEvents()

  // Navigate to game when server starts it
  useEffect(() => {
    if (gamePhase === 'in-game') setPage('poker-table')
  }, [gamePhase, setPage])

  // Clean up socket on unmount
  useEffect(() => {
    return () => {
      if (!currentLobby) disconnectSocket()
    }
  }, [])

  return (
    <motion.div
      className="flex flex-col items-center justify-center h-full gap-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="text-center mb-4">
        <h2 className="text-xl font-light tracking-[0.3em] text-white uppercase">Multiplayer</h2>
      </div>

      <AnimatePresence mode="wait">
        {currentLobby ? (
          <motion.div key="room" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <LobbyRoom lobby={currentLobby} />
          </motion.div>
        ) : (
          <motion.div key="setup" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <JoinOrCreateView />
          </motion.div>
        )}
      </AnimatePresence>

      <Button variant="ghost" size="sm" onClick={() => setPage('main-menu')}>← Back</Button>
    </motion.div>
  )
}
