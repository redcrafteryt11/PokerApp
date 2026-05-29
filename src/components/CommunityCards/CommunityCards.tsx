import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { Card } from '@/types/card'
import { PokerCard } from '@/components/PokerCard'

interface CommunityCardsProps {
  cards: Card[]
}

export const CommunityCards = React.memo(function CommunityCards({ cards }: CommunityCardsProps) {
  return (
    <div className="flex gap-2 items-center justify-center">
      <AnimatePresence mode="popLayout">
        {Array.from({ length: 5 }, (_, i) => {
          const card = cards[i]
          return card ? (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: -20, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3, delay: i * 0.08, ease: 'easeOut' }}
            >
              <PokerCard card={card} faceDown={false} size="md" />
            </motion.div>
          ) : (
            <motion.div
              key={`empty-${i}`}
              className="w-14 h-20 rounded-lg border border-[#1a1a1a] bg-black/20"
            />
          )
        })}
      </AnimatePresence>
    </div>
  )
})
