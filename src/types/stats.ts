/** Per-player statistics — designed for future ELO/rank/achievement systems */
export interface PlayerStats {
  playerId: string
  handsPlayed: number
  handsWon: number
  biggestPot: number
  totalChipsWon: number
  totalChipsLost: number
  foldRate: number
  showdownWinRate: number
  /** Timestamp of first and most recent session */
  firstSeen: number
  lastSeen: number
}

export interface SessionStats {
  sessionId: string
  startedAt: number
  endedAt: number | null
  handsPlayed: number
  peakChips: number
  endingChips: number
  startingChips: number
}

export interface Achievement {
  id: string
  label: string
  description: string
  unlockedAt: number | null
}

/** Placeholder achievement definitions — extend as features grow */
export const ACHIEVEMENTS: Omit<Achievement, 'unlockedAt'>[] = [
  { id: 'first-win', label: 'First Win', description: 'Win your first hand' },
  { id: 'royal-flush', label: 'Royal Flush', description: 'Hit a royal flush' },
  { id: 'comeback', label: 'Comeback Kid', description: 'Win after being below 100 chips' },
  { id: 'bluff-master', label: 'Bluff Master', description: 'Win a hand with high card only at showdown' },
]
