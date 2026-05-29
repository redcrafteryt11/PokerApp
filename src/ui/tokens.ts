/** Design tokens for use in TypeScript/JS contexts (not Tailwind classes) */
export const colors = {
  bg: '#000000',
  surface: '#111111',
  surfaceRaised: '#1a1a1a',
  border: '#2a2a2a',
  textPrimary: '#f5f5f5',
  textSecondary: '#888888',
  textMuted: '#555555',
  success: '#4ade80',
  danger: '#f87171',
  warning: '#facc15',
} as const

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 40,
} as const

export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
  full: 9999,
} as const

export const animation = {
  fast: 0.15,
  normal: 0.25,
  slow: 0.4,
} as const
