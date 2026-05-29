import React from 'react'
import { motion } from 'framer-motion'
import type { Card } from '@/types/card'
import { RANK_LABELS, SUIT_SYMBOLS } from '@/types/card'
import { CardBack } from './CardBack'

interface PokerCardProps {
  card: Card | null
  faceDown?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
  highlighted?: boolean
}

const SIZES = {
  sm: { w: 40, h: 56, rank: 'text-xs', suit: 'text-base' },
  md: { w: 56, h: 80, rank: 'text-sm', suit: 'text-xl' },
  lg: { w: 72, h: 100, rank: 'text-base', suit: 'text-2xl' },
}

const RED_SUITS = new Set(['hearts', 'diamonds'])

export const PokerCard = React.memo(function PokerCard({
  card,
  faceDown = false,
  size = 'md',
  className = '',
  highlighted = false,
}: PokerCardProps) {
  const dim = SIZES[size]

  if (!card || faceDown) {
    return (
      <motion.div
        layout
        layoutId={card ? `card-${card.id}` : undefined}
        className={className}
      >
        <CardBack width={dim.w} height={dim.h} />
      </motion.div>
    )
  }

  const isRed = RED_SUITS.has(card.suit)
  const rankLabel = RANK_LABELS[card.rank]
  const suitSymbol = SUIT_SYMBOLS[card.suit]
  const textColor = isRed ? 'text-red-400' : 'text-white'

  return (
    <motion.div
      layout
      layoutId={`card-${card.id}`}
      whileHover={{ y: -4, transition: { duration: 0.15 } }}
      className={[
        'rounded-lg border bg-[#f8f8f8] flex flex-col justify-between p-1.5 select-none overflow-hidden',
        highlighted ? 'border-white/60 shadow-[0_0_12px_rgba(255,255,255,0.2)]' : 'border-[#ccc]',
        className,
      ].join(' ')}
      style={{ width: dim.w, height: dim.h }}
    >
      {/* Top-left rank + suit */}
      <div className={`flex flex-col leading-none ${textColor}`}>
        <span className={`font-bold ${dim.rank}`}>{rankLabel}</span>
        <span className={`${dim.suit} leading-none`}>{suitSymbol}</span>
      </div>

      {/* Center suit */}
      <div className={`flex items-center justify-center text-2xl ${textColor} opacity-20`}>
        {suitSymbol}
      </div>

      {/* Bottom-right rank + suit (inverted) */}
      <div className={`flex flex-col leading-none items-end rotate-180 ${textColor}`}>
        <span className={`font-bold ${dim.rank}`}>{rankLabel}</span>
        <span className={`${dim.suit} leading-none`}>{suitSymbol}</span>
      </div>
    </motion.div>
  )
})
