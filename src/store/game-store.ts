import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import type { GameState, GameAction } from '@/types/game'
import type { AILevel } from '@/types/player'
import {
  createInitialGameState,
  applyAction as engineApplyAction,
  startNewHand,
} from '@/poker/game-engine'
import { createRNG } from '@/lib/rng'
import { createLogger } from '@/lib/logger'

const log = createLogger('GameStore')

interface GameStore extends GameState {
  // Local-AI game
  initLocalGame: (playerName: string, aiCount: number, aiLevel: AILevel, startingChips?: number) => void
  // Online game — server pushes authoritative state
  initOnlineGame: (initialState: GameState) => void
  receiveServerUpdate: (state: GameState) => void
  // Actions
  applyAction: (action: GameAction) => void
  startNextHand: () => void
  setAnimating: (v: boolean) => void
  reset: () => void
}

const EMPTY_STATE: GameState = {
  phase: 'idle',
  mode: 'local-ai',
  players: [],
  communityCards: [],
  deck: [],
  pots: [],
  currentPlayerIndex: 0,
  dealerIndex: 0,
  minBet: 20,
  bigBlind: 20,
  smallBlind: 10,
  lastRaiseAmount: 20,
  roundNumber: 0,
  lastAction: null,
  roundResult: null,
  isAnimating: false,
  actionLog: [],
  rngSeed: 0,
}

export const useGameStore = create<GameStore>()(
  immer((set, get) => ({
    ...EMPTY_STATE,

    initLocalGame: (playerName, aiCount, aiLevel, startingChips = 1000) => {
      log.info('Starting local game', { playerName, aiCount, aiLevel })
      const state = createInitialGameState(playerName, aiCount, aiLevel, startingChips)
      set(() => state)
    },

    initOnlineGame: (initialState) => {
      log.info('Starting online game')
      set(() => ({ ...initialState, mode: 'online' as const }))
    },

    receiveServerUpdate: (serverState) => {
      set(() => serverState)
    },

    applyAction: (action) => {
      const current = get()
      if (current.mode === 'online') {
        // Online: don't apply locally — wait for server broadcast
        log.debug('Action sent to server, awaiting state update', action.type)
        return
      }
      log.debug('Applying action', action.type)
      const next = engineApplyAction(current, action)
      set(() => next)
    },

    startNextHand: () => {
      const current = get()
      log.info('Starting next hand', { round: current.roundNumber })
      const rng = createRNG(current.rngSeed + current.roundNumber)
      const next = startNewHand(current, rng)
      set(() => next)
    },

    setAnimating: (v) => set((s) => { s.isAnimating = v }),

    reset: () => set(() => EMPTY_STATE),
  })),
)
