import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useUIStore } from '@/store/ui-store'
import { MainMenuPage } from '@/pages/MainMenuPage'
import { PokerTablePage } from '@/pages/PokerTablePage'
import { LobbyPage } from '@/pages/LobbyPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { ToastContainer } from '@/components/shared/Toast'
import { ErrorBoundary } from '@/components/shared/ErrorBoundary'

function TitleBar() {
  return (
    <div
      className="flex items-center justify-between h-8 px-4 bg-black border-b border-[#111] shrink-0"
      style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
    >
      <span className="text-[10px] text-gray-700 tracking-[0.3em] uppercase select-none">PokerApp</span>
      <div
        className="flex gap-2"
        style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
      >
        {(['minimize', 'maximize', 'close'] as const).map(action => (
          <button
            key={action}
            onClick={() => window.electronAPI?.[action]()}
            className={`w-3 h-3 rounded-full transition-opacity opacity-40 hover:opacity-100 ${
              action === 'close' ? 'bg-red-500' : action === 'maximize' ? 'bg-yellow-500' : 'bg-green-500'
            }`}
          />
        ))}
      </div>
    </div>
  )
}

export function App() {
  const page = useUIStore(s => s.page)

  return (
    <div className="flex flex-col h-screen bg-black overflow-hidden">
      <TitleBar />

      <div className="flex-1 overflow-hidden relative">
        <ErrorBoundary>
          <AnimatePresence mode="wait">
            {page === 'main-menu' && (
              <motion.div key="main-menu" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <MainMenuPage />
              </motion.div>
            )}
            {page === 'poker-table' && (
              <motion.div key="poker-table" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <PokerTablePage />
              </motion.div>
            )}
            {page === 'lobby' && (
              <motion.div key="lobby" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <LobbyPage />
              </motion.div>
            )}
          </AnimatePresence>
        </ErrorBoundary>
      </div>

      {/* Settings modal — always mounted */}
      <SettingsPage />

      {/* Toast notifications */}
      <ToastContainer />
    </div>
  )
}
