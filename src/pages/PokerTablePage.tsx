import React from 'react'
import { motion } from 'framer-motion'
import { PokerTable } from '@/components/PokerTable'
import { Button } from '@/components/shared/Button'
import { ErrorBoundary } from '@/components/shared/ErrorBoundary'
import { useUIStore } from '@/store/ui-store'
import { useGameStore } from '@/store/game-store'

function PhaseLabel() {
  const phase = useGameStore(s => s.phase)
  const roundNumber = useGameStore(s => s.roundNumber)

  const PHASE_LABELS: Record<string, string> = {
    'pre-flop': 'Pre-Flop',
    flop: 'Flop',
    turn: 'Turn',
    river: 'River',
    showdown: 'Showdown',
    'round-over': 'Round Over',
  }

  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-gray-600 tracking-widest uppercase">{PHASE_LABELS[phase] ?? ''}</span>
      <span className="text-xs text-gray-700">· Hand {roundNumber}</span>
    </div>
  )
}

export function PokerTablePage() {
  const setPage = useUIStore(s => s.setPage)
  const reset = useGameStore(s => s.reset)

  function handleLeave() {
    reset()
    setPage('main-menu')
  }

  return (
    <motion.div
      className="flex flex-col h-full bg-black"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#111] shrink-0">
        <Button variant="ghost" size="sm" onClick={handleLeave}>← Leave</Button>
        <PhaseLabel />
        <div className="w-16" /> {/* spacer */}
      </div>

      {/* Main table */}
      <div className="flex-1 relative overflow-hidden">
        <ErrorBoundary onReset={reset}>
          <PokerTable />
        </ErrorBoundary>
      </div>
    </motion.div>
  )
}
