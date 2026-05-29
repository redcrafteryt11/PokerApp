import React, { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Pot } from '@/types/game'

interface PotDisplayProps {
  pots: Pot[]
}

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(value)
  const prevRef = useRef(value)

  useEffect(() => {
    const from = prevRef.current
    const to = value
    prevRef.current = value

    if (from === to) return

    const duration = 400
    const start = performance.now()

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(from + (to - from) * eased))
      if (progress < 1) requestAnimationFrame(tick)
    }

    requestAnimationFrame(tick)
  }, [value])

  return <>{display.toLocaleString()}</>
}

export const PotDisplay = React.memo(function PotDisplay({ pots }: PotDisplayProps) {
  const total = pots.reduce((s, p) => s + p.amount, 0)

  if (total === 0) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center gap-1"
      >
        <div className="flex items-baseline gap-2">
          <span className="text-xs text-gray-500 tracking-widest uppercase">Pot</span>
          <span className="text-xl font-semibold text-white tabular-nums">
            <AnimatedNumber value={total} />
          </span>
        </div>

        {/* Side pots */}
        {pots.length > 1 && (
          <div className="flex gap-3">
            {pots.map((pot, i) => (
              <span key={i} className="text-[10px] text-gray-500">
                {i === 0 ? 'Main' : `Side ${i}`}: {pot.amount.toLocaleString()}
              </span>
            ))}
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  )
})
