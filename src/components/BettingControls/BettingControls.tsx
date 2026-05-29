import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Button } from '@/components/shared/Button'
import { BetSlider } from './BetSlider'
import { useGameActions } from '@/hooks/useGameActions'
import { useAudioManager } from '@/hooks/useAudioManager'
import type { GameState } from '@/types/game'

interface BettingControlsProps {
  state: GameState
}

export const BettingControls = React.memo(function BettingControls({ state }: BettingControlsProps) {
  const [showRaiseSlider, setShowRaiseSlider] = useState(false)
  const actions = useGameActions()
  const { play } = useAudioManager()

  const currentPlayer = state.players[state.currentPlayerIndex]
  if (!currentPlayer || !currentPlayer.isLocalPlayer) return null
  if (state.isAnimating || state.phase === 'showdown' || state.phase === 'round-over' || state.phase === 'idle') return null

  const callAmount = state.minBet - currentPlayer.currentBet
  const canCheck = callAmount === 0
  const canAffordCall = callAmount <= currentPlayer.chips
  const minRaise = Math.min(currentPlayer.chips, state.minBet + state.lastRaiseAmount)
  const canRaise = currentPlayer.chips > callAmount

  function handleAction(fn: () => void, sound: 'chipPlace' | 'fold' | 'buttonClick') {
    play(sound)
    fn()
    setShowRaiseSlider(false)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center gap-3 w-full max-w-sm"
    >
      <AnimatePresence mode="wait">
        {showRaiseSlider ? (
          <motion.div
            key="slider"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="w-full bg-[#111] border border-[#2a2a2a] rounded-2xl p-4"
          >
            <BetSlider
              min={minRaise}
              max={currentPlayer.chips + currentPlayer.currentBet}
              bigBlind={state.bigBlind}
              onConfirm={(amount) => {
                play('chipPlace')
                actions.raise(amount)
                setShowRaiseSlider(false)
              }}
              onCancel={() => setShowRaiseSlider(false)}
            />
          </motion.div>
        ) : (
          <motion.div
            key="buttons"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex gap-2"
          >
            <Button variant="danger" size="md" onClick={() => handleAction(actions.fold, 'fold')}>
              Fold
            </Button>

            {canCheck ? (
              <Button variant="secondary" size="md" onClick={() => handleAction(actions.check, 'buttonClick')}>
                Check
              </Button>
            ) : (
              <Button
                variant="secondary"
                size="md"
                disabled={!canAffordCall}
                onClick={() => handleAction(actions.call, 'chipPlace')}
              >
                Call {callAmount.toLocaleString()}
              </Button>
            )}

            {canRaise && (
              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  play('buttonClick')
                  setShowRaiseSlider(true)
                }}
              >
                Raise
              </Button>
            )}

            <Button
              variant="secondary"
              size="md"
              onClick={() => handleAction(actions.allIn, 'chipPlace')}
            >
              All In
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Turn indicator */}
      <p className="text-xs text-gray-600 tracking-widest">YOUR TURN</p>
    </motion.div>
  )
})
