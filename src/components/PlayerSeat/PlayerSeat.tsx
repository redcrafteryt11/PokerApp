import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Player } from '@/types/player'
import { PokerCard } from '@/components/PokerCard'
import { PlayerAvatar } from './PlayerAvatar'

interface PlayerSeatProps {
  player: Player
  isCurrentTurn: boolean
  isLocalPlayer: boolean
}

const STATUS_BADGE: Record<string, { label: string; color: string }> = {
  folded:  { label: 'FOLD', color: 'text-red-500 border-red-900' },
  'all-in': { label: 'ALL IN', color: 'text-yellow-400 border-yellow-800' },
}

export const PlayerSeat = React.memo(function PlayerSeat({ player, isCurrentTurn, isLocalPlayer }: PlayerSeatProps) {
  const isInactive = player.status === 'folded' || player.status === 'sitting-out'

  return (
    <motion.div
      layout
      className={`flex flex-col items-center gap-1.5 transition-opacity duration-300 ${isInactive ? 'opacity-40' : 'opacity-100'}`}
    >
      {/* Cards */}
      <div className="flex gap-1">
        {player.holeCards.length === 2 ? (
          player.holeCards.map(card => (
            <PokerCard
              key={card.id}
              card={card}
              faceDown={!isLocalPlayer && !player.holeCardsRevealed}
              size="sm"
            />
          ))
        ) : (
          <>
            <div className="w-[40px] h-[56px] rounded-md border border-[#1a1a1a] bg-transparent" />
            <div className="w-[40px] h-[56px] rounded-md border border-[#1a1a1a] bg-transparent" />
          </>
        )}
      </div>

      {/* Avatar + Name */}
      <PlayerAvatar player={player} isCurrentTurn={isCurrentTurn} />

      <div className="text-center">
        <p className="text-xs font-medium text-gray-200 leading-tight max-w-[80px] truncate">
          {player.name}
          {player.isDealer && <span className="ml-1 text-gray-500">D</span>}
        </p>

        {/* Role badges */}
        <div className="flex gap-1 justify-center mt-0.5">
          {player.isSmallBlind && (
            <span className="text-[9px] text-gray-500 border border-[#2a2a2a] rounded px-1">SB</span>
          )}
          {player.isBigBlind && (
            <span className="text-[9px] text-gray-500 border border-[#2a2a2a] rounded px-1">BB</span>
          )}
          {player.status in STATUS_BADGE && (
            <span className={`text-[9px] border rounded px-1 ${STATUS_BADGE[player.status]?.color}`}>
              {STATUS_BADGE[player.status]?.label}
            </span>
          )}
        </div>

        {/* Chip count */}
        <p className="text-xs text-gray-400 mt-0.5">{player.chips.toLocaleString()}</p>

        {/* Current bet */}
        <AnimatePresence>
          {player.currentBet > 0 && (
            <motion.p
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-[10px] text-white font-semibold"
            >
              +{player.currentBet}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
})
