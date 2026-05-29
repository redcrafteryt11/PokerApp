import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Settings {
  masterVolume: number      // 0–1
  sfxVolume: number         // 0–1
  playerName: string
  animationSpeed: 'slow' | 'normal' | 'fast'
  serverUrl: string
}

interface SettingsStore extends Settings {
  update: (partial: Partial<Settings>) => void
  reset: () => void
}

const DEFAULTS: Settings = {
  masterVolume: 0.8,
  sfxVolume: 0.7,
  playerName: 'Player',
  animationSpeed: 'normal',
  serverUrl: 'http://localhost:3001',
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...DEFAULTS,
      update: (partial) => set((s) => ({ ...s, ...partial })),
      reset: () => set(DEFAULTS),
    }),
    {
      name: 'poker-settings',
    },
  ),
)
