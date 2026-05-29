import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { PlayerStats, Achievement } from '@/types/stats'
import { ACHIEVEMENTS } from '@/types/stats'

interface StatsStore {
  stats: PlayerStats
  achievements: Achievement[]
  sessionStartChips: number

  recordHandWon: (potAmount: number) => void
  recordHandLost: (chipsLost: number) => void
  recordFold: () => void
  recordShowdown: (won: boolean) => void
  checkAchievements: (chips: number) => void
  startSession: (chips: number) => void
  reset: () => void
}

function emptyStats(): PlayerStats {
  return {
    playerId: 'local',
    handsPlayed: 0,
    handsWon: 0,
    biggestPot: 0,
    totalChipsWon: 0,
    totalChipsLost: 0,
    foldRate: 0,
    showdownWinRate: 0,
    firstSeen: Date.now(),
    lastSeen: Date.now(),
  }
}

export const useStatsStore = create<StatsStore>()(
  persist(
    (set, get) => ({
      stats: emptyStats(),
      achievements: ACHIEVEMENTS.map(a => ({ ...a, unlockedAt: null })),
      sessionStartChips: 1000,

      recordHandWon: (potAmount) => set(s => ({
        stats: {
          ...s.stats,
          handsPlayed: s.stats.handsPlayed + 1,
          handsWon: s.stats.handsWon + 1,
          biggestPot: Math.max(s.stats.biggestPot, potAmount),
          totalChipsWon: s.stats.totalChipsWon + potAmount,
          lastSeen: Date.now(),
        },
      })),

      recordHandLost: (chipsLost) => set(s => ({
        stats: {
          ...s.stats,
          handsPlayed: s.stats.handsPlayed + 1,
          totalChipsLost: s.stats.totalChipsLost + chipsLost,
          lastSeen: Date.now(),
        },
      })),

      recordFold: () => set(s => {
        const total = s.stats.handsPlayed + 1
        return {
          stats: {
            ...s.stats,
            handsPlayed: total,
            foldRate: (s.stats.foldRate * s.stats.handsPlayed + 1) / total,
          },
        }
      }),

      recordShowdown: (won) => set(s => {
        const prev = s.stats.showdownWinRate
        const count = s.stats.handsPlayed
        return {
          stats: {
            ...s.stats,
            showdownWinRate: (prev * count + (won ? 1 : 0)) / (count + 1),
          },
        }
      }),

      checkAchievements: (chips) => {
        const { achievements } = get()
        // first-win handled by recordHandWon caller
        // comeback: under 100 chips
        if (chips < 100) {
          // flag for comeback check on next win — stored in metadata elsewhere
        }
        set({ achievements })
      },

      startSession: (chips) => set({ sessionStartChips: chips }),

      reset: () => set({ stats: emptyStats() }),
    }),
    { name: 'poker-stats' },
  ),
)
