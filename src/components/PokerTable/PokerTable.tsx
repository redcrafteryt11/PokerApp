import React from 'react'
import { LayoutGroup } from 'framer-motion'
import { TableFelt } from './TableFelt'
import { PlayerSeat } from '@/components/PlayerSeat'
import { CommunityCards } from '@/components/CommunityCards'
import { PotDisplay } from '@/components/PotDisplay'
import { BettingControls } from '@/components/BettingControls'
import { GameController } from '@/game/GameController'
import { WinnerBanner } from './WinnerBanner'
import { useGameStore } from '@/store/game-store'

// Oval seat positions — seat 0 = bottom-center (local player)
const SEAT_POSITIONS: Array<{ top: string; left: string }> = [
  { top: '82%', left: '50%' }, // 0 — bottom (local)
  { top: '68%', left: '12%' }, // 1
  { top: '38%', left: '4%'  }, // 2
  { top: '12%', left: '18%' }, // 3
  { top: '5%',  left: '50%' }, // 4 — top
  { top: '12%', left: '82%' }, // 5
  { top: '38%', left: '96%' }, // 6
  { top: '68%', left: '88%' }, // 7
  { top: '82%', left: '30%' }, // 8
]

export const PokerTable = React.memo(function PokerTable() {
  const state = useGameStore()

  return (
    <LayoutGroup>
      <div className="relative w-full h-full bg-black overflow-hidden select-none">
        <TableFelt />

        {/* Player seats — rendered at absolute positions around the oval */}
        {state.players.map((player, idx) => {
          const pos = SEAT_POSITIONS[player.seatIndex] ?? SEAT_POSITIONS[0]
          return (
            <div
              key={player.id}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ top: pos.top, left: pos.left }}
            >
              <PlayerSeat
                player={player}
                isCurrentTurn={state.currentPlayerIndex === idx && state.phase !== 'idle' && state.phase !== 'round-over'}
                isLocalPlayer={player.isLocalPlayer}
              />
            </div>
          )
        })}

        {/* Center: community cards + pot */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-4">
          <PotDisplay pots={state.pots} />
          <CommunityCards cards={state.communityCards} />
        </div>

        {/* Bottom: betting controls */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          <BettingControls state={state} />
        </div>

        {/* Invisible AI orchestrator */}
        <GameController />

        {/* Winner announcement */}
        <WinnerBanner />
      </div>
    </LayoutGroup>
  )
})
