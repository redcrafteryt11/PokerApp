import React, { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useGameStore } from '@/store/game-store'
import { useUIStore } from '@/store/ui-store'
import { Button } from '@/components/shared/Button'

export function WinnerBanner() {
  const phase = useGameStore(s => s.phase)
  const roundResult = useGameStore(s => s.roundResult)
  const players = useGameStore(s => s.players)
  const startNextHand = useGameStore(s => s.startNextHand)
  const visible = useUIStore(s => s.winnerBannerVisible)
  const setVisible = useUIStore(s => s.setWinnerBannerVisible)
  const setPage = useUIStore(s => s.setPage)

  useEffect(() => {
    if (phase === 'round-over') setVisible(true)
  }, [phase, setVisible])

  if (!visible || !roundResult) return null

  const primaryWinner = roundResult.winners[0]
  const winnerPlayer = players.find(p => p.id === primaryWinner?.playerId)
  const isBust = players.filter(p => p.chips > 0).length <= 1

  return (
    <AnimatePresence>
      <motion.div
        className="absolute inset-0 flex items-center justify-center z-40 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="pointer-events-auto bg-[#111]/95 border border-[#2a2a2a] rounded-2xl px-10 py-8 flex flex-col items-center gap-5 backdrop-blur-sm shadow-2xl"
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        >
          <p className="text-xs text-gray-500 tracking-widest uppercase">Round Over</p>

          <div className="text-center">
            <p className="text-2xl font-semibold text-white">{winnerPlayer?.name ?? 'Unknown'}</p>
            {roundResult.winners[0]?.handResult && (
              <p className="text-sm text-gray-400 mt-1">{roundResult.winners[0].handResult.description}</p>
            )}
            <p className="text-lg text-gray-300 mt-2">
              +{primaryWinner?.amount?.toLocaleString()}
            </p>
          </div>

          <div className="flex gap-3">
            {isBust ? (
              <Button variant="primary" onClick={() => { setVisible(false); setPage('main-menu') }}>
                Main Menu
              </Button>
            ) : (
              <Button variant="primary" onClick={() => { setVisible(false); startNextHand() }}>
                Next Hand
              </Button>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
