import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/shared/Button'
import { Modal } from '@/components/shared/Modal'
import { Input } from '@/components/shared/Input'
import { useGameStore } from '@/store/game-store'
import { useUIStore } from '@/store/ui-store'
import { useSettingsStore } from '@/store/settings-store'
import type { AILevel } from '@/types/player'

function AIGameSetup({ onClose }: { onClose: () => void }) {
  const playerName = useSettingsStore(s => s.playerName)
  const updateSettings = useSettingsStore(s => s.update)
  const initLocalGame = useGameStore(s => s.initLocalGame)
  const setPage = useUIStore(s => s.setPage)

  const [name, setName] = useState(playerName)
  const [aiCount, setAICount] = useState(2)
  const [aiLevel, setAILevel] = useState<AILevel>('medium')

  function startGame() {
    const trimmed = name.trim() || 'Player'
    updateSettings({ playerName: trimmed })
    initLocalGame(trimmed, aiCount, aiLevel)
    setPage('poker-table')
    onClose()
  }

  const levelOptions: AILevel[] = ['easy', 'medium', 'hard']

  return (
    <div className="flex flex-col gap-5">
      <Input
        label="Your name"
        value={name}
        onChange={e => setName(e.target.value)}
        maxLength={20}
        autoFocus
      />

      <div className="flex flex-col gap-2">
        <label className="text-xs text-gray-400 tracking-wider uppercase">AI opponents</label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map(n => (
            <button
              key={n}
              onClick={() => setAICount(n)}
              className={[
                'flex-1 py-2 text-sm rounded-lg border transition-colors duration-150',
                aiCount === n
                  ? 'border-white bg-white text-black'
                  : 'border-[#2a2a2a] text-gray-400 hover:border-white/40',
              ].join(' ')}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-xs text-gray-400 tracking-wider uppercase">Difficulty</label>
        <div className="flex gap-2">
          {levelOptions.map(l => (
            <button
              key={l}
              onClick={() => setAILevel(l)}
              className={[
                'flex-1 py-2 text-sm rounded-lg border transition-colors duration-150 capitalize',
                aiLevel === l
                  ? 'border-white bg-white text-black'
                  : 'border-[#2a2a2a] text-gray-400 hover:border-white/40',
              ].join(' ')}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <Button variant="primary" size="lg" onClick={startGame} className="mt-2">
        Deal Cards
      </Button>
    </div>
  )
}

export function MainMenuPage() {
  const [showAISetup, setShowAISetup] = useState(false)
  const setPage = useUIStore(s => s.setPage)
  const setSettingsOpen = useUIStore(s => s.setSettingsOpen)

  return (
    <motion.div
      className="flex flex-col items-center justify-center h-full gap-2"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="mb-12 text-center"
      >
        <h1 className="text-6xl font-thin tracking-[0.3em] text-white uppercase">Poker</h1>
        <p className="text-xs text-gray-600 tracking-[0.5em] uppercase mt-2">Texas Hold'em</p>
      </motion.div>

      {/* Menu items */}
      <motion.div
        className="flex flex-col gap-3 w-52"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.25 }}
      >
        <Button variant="primary" size="lg" onClick={() => setShowAISetup(true)}>
          Play vs AI
        </Button>
        <Button variant="secondary" size="lg" onClick={() => setPage('lobby')}>
          Multiplayer
        </Button>
        <Button variant="ghost" size="lg" onClick={() => setSettingsOpen(true)}>
          Settings
        </Button>
        <Button
          variant="ghost"
          size="lg"
          onClick={() => window.electronAPI?.close()}
          className="text-gray-600 hover:text-red-400"
        >
          Exit
        </Button>
      </motion.div>

      {/* Version */}
      <p className="absolute bottom-6 text-[10px] text-gray-700 tracking-widest">v1.0.0</p>

      <Modal open={showAISetup} onClose={() => setShowAISetup(false)} title="New Game">
        <AIGameSetup onClose={() => setShowAISetup(false)} />
      </Modal>
    </motion.div>
  )
}
