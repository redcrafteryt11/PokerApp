/**
 * UI / animation state — completely separate from the authoritative game state.
 * Game logic never reads from this store. Only components and animation hooks do.
 */
import { create } from 'zustand'
import type { GamePhase } from '@/types/game'

export type AppPage = 'main-menu' | 'poker-table' | 'lobby' | 'settings'

export interface ToastMessage {
  id: string
  message: string
  type: 'info' | 'success' | 'error'
}

interface UIStore {
  page: AppPage
  isDealing: boolean
  lastAnimatedPhase: GamePhase | null
  toasts: ToastMessage[]
  settingsOpen: boolean
  winnerBannerVisible: boolean

  setPage: (page: AppPage) => void
  setDealing: (v: boolean) => void
  setLastAnimatedPhase: (phase: GamePhase) => void
  addToast: (msg: Omit<ToastMessage, 'id'>) => void
  removeToast: (id: string) => void
  setSettingsOpen: (v: boolean) => void
  setWinnerBannerVisible: (v: boolean) => void
}

export const useUIStore = create<UIStore>()((set) => ({
  page: 'main-menu',
  isDealing: false,
  lastAnimatedPhase: null,
  toasts: [],
  settingsOpen: false,
  winnerBannerVisible: false,

  setPage: (page) => set({ page }),
  setDealing: (v) => set({ isDealing: v }),
  setLastAnimatedPhase: (phase) => set({ lastAnimatedPhase: phase }),
  addToast: (msg) => set((s) => ({
    toasts: [...s.toasts, { ...msg, id: `${Date.now()}-${Math.random()}` }],
  })),
  removeToast: (id) => set((s) => ({ toasts: s.toasts.filter(t => t.id !== id) })),
  setSettingsOpen: (v) => set({ settingsOpen: v }),
  setWinnerBannerVisible: (v) => set({ winnerBannerVisible: v }),
}))
