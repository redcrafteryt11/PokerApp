import React from 'react'
import { motion } from 'framer-motion'
import type { Player } from '@/types/player'

interface PlayerAvatarProps {
  player: Player
  isCurrentTurn: boolean
  size?: number
}

export const PlayerAvatar = React.memo(function PlayerAvatar({ player, isCurrentTurn, size = 44 }: PlayerAvatarProps) {
  const initials = player.name.slice(0, 2).toUpperCase()

  return (
    <div className="relative" style={{ width: size, height: size }}>
      {/* Turn pulse ring */}
      {isCurrentTurn && (
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-white"
          animate={{ scale: [1, 1.15, 1], opacity: [0.8, 0.3, 0.8] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      {/* Avatar circle */}
      <motion.div
        animate={isCurrentTurn ? { borderColor: 'rgba(255,255,255,0.8)' } : { borderColor: 'rgba(42,42,42,1)' }}
        transition={{ duration: 0.3 }}
        className="w-full h-full rounded-full bg-[#1a1a1a] border-2 flex items-center justify-center"
        style={{ borderColor: isCurrentTurn ? 'rgba(255,255,255,0.8)' : '#2a2a2a' }}
      >
        <span className="text-xs font-semibold text-gray-300 tracking-wide">{initials}</span>
      </motion.div>

      {/* Status indicator dot */}
      {player.status === 'all-in' && (
        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-yellow-400 border border-black" />
      )}
      {player.status === 'folded' && (
        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-red-600 border border-black" />
      )}
    </div>
  )
})
