import { useSettingsStore } from '@/store/settings-store'
import type { Variants } from 'framer-motion'

const SPEED_MULTIPLIER = { slow: 2, normal: 1, fast: 0.5 }

export function useAnimationVariants() {
  const speed = useSettingsStore(s => s.animationSpeed)
  const m = SPEED_MULTIPLIER[speed]

  const cardDeal: Variants = {
    hidden: { opacity: 0, y: -40, scale: 0.8, rotateY: 90 },
    visible: {
      opacity: 1, y: 0, scale: 1, rotateY: 0,
      transition: { duration: 0.35 * m, ease: 'easeOut' },
    },
  }

  const fadeIn: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.25 * m } },
  }

  const slideUp: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 * m, ease: 'easeOut' } },
    exit: { opacity: 0, y: -10, transition: { duration: 0.2 * m } },
  }

  const pageTransition: Variants = {
    hidden: { opacity: 0, scale: 0.97 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.3 * m, ease: 'easeOut' } },
    exit: { opacity: 0, scale: 1.02, transition: { duration: 0.2 * m } },
  }

  const chipPop: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: {
      scale: 1, opacity: 1,
      transition: { type: 'spring', stiffness: 500, damping: 25 },
    },
  }

  return { cardDeal, fadeIn, slideUp, pageTransition, chipPop }
}
