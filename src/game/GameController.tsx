import { useEffect, useRef, useCallback } from 'react'
import { useGameStore } from '@/store/game-store'
import { useAudioManager } from '@/hooks/useAudioManager'
import type { AIWorkerMessage, AIWorkerResponse } from '@/types/game'
import { randomSeed } from '@/lib/rng'
import { createLogger } from '@/lib/logger'

const log = createLogger('GameController')

/**
 * Invisible component that drives AI turns via a Web Worker.
 * Rendered inside PokerTable. Returns null — pure orchestration.
 */
export function GameController() {
  const phase = useGameStore(s => s.phase)
  const currentPlayerIndex = useGameStore(s => s.currentPlayerIndex)
  const players = useGameStore(s => s.players)
  const isAnimating = useGameStore(s => s.isAnimating)
  const mode = useGameStore(s => s.mode)
  const applyAction = useGameStore(s => s.applyAction)
  const { play } = useAudioManager()

  const workerRef = useRef<Worker | null>(null)
  const pendingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Initialize AI Web Worker
  useEffect(() => {
    workerRef.current = new Worker(
      new URL('../workers/ai.worker.ts', import.meta.url),
      { type: 'module' },
    )

    workerRef.current.onmessage = (e: MessageEvent<AIWorkerResponse>) => {
      const { playerId, decision } = e.data
      log.debug('AI decision received', { playerId, action: decision.action })
      play('chipPlace')
      applyAction({
        type: decision.action,
        amount: decision.amount,
        playerId,
        timestamp: Date.now(),
        v: 1,
      })
    }

    workerRef.current.onerror = (err) => {
      log.error('AI Worker error', err.message)
    }

    return () => {
      workerRef.current?.terminate()
      workerRef.current = null
    }
  }, [applyAction, play])

  const triggerAI = useCallback(() => {
    const state = useGameStore.getState()
    const currentPlayer = state.players[state.currentPlayerIndex]

    if (!currentPlayer?.isAI) return
    if (state.isAnimating) return
    if (!['pre-flop', 'flop', 'turn', 'river'].includes(state.phase)) return
    if (mode === 'online') return

    const delay = 400 + Math.random() * 400 // base delay before sending to worker

    pendingTimerRef.current = setTimeout(() => {
      if (!workerRef.current) return

      const msg: AIWorkerMessage = {
        type: 'compute',
        playerId: currentPlayer.id,
        gameState: useGameStore.getState(),
        aiLevel: currentPlayer.aiLevel ?? 'easy',
        seed: randomSeed(),
      }

      log.debug('Sending to AI Worker', { player: currentPlayer.name, level: currentPlayer.aiLevel })
      workerRef.current.postMessage(msg)
    }, delay)
  }, [mode])

  // Fire AI when it's an AI player's turn
  useEffect(() => {
    if (pendingTimerRef.current) {
      clearTimeout(pendingTimerRef.current)
      pendingTimerRef.current = null
    }

    const currentPlayer = players[currentPlayerIndex]
    if (!currentPlayer?.isAI || isAnimating || mode === 'online') return
    if (!['pre-flop', 'flop', 'turn', 'river'].includes(phase)) return

    triggerAI()

    return () => {
      if (pendingTimerRef.current) {
        clearTimeout(pendingTimerRef.current)
        pendingTimerRef.current = null
      }
    }
  }, [currentPlayerIndex, phase, isAnimating, mode, players, triggerAI])

  return null
}
