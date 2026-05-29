import React from 'react'
import { motion, type HTMLMotionProps } from 'framer-motion'
import { Spinner } from './Spinner'

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: Variant
  size?: Size
  loading?: boolean
  icon?: React.ReactNode
  children?: React.ReactNode
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:   'bg-white text-black hover:bg-gray-100 border border-white',
  secondary: 'bg-transparent text-white border border-[#2a2a2a] hover:border-white hover:bg-white/5',
  danger:    'bg-transparent text-red-400 border border-red-900 hover:bg-red-950/40 hover:border-red-400',
  ghost:     'bg-transparent text-gray-400 border-transparent hover:text-white hover:bg-white/5',
}

const SIZE_CLASSES: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-xs rounded-md',
  md: 'px-5 py-2.5 text-sm rounded-lg',
  lg: 'px-7 py-3 text-base rounded-xl',
}

export const Button = React.memo(function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  className = '',
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      whileHover={{ scale: 1.01 }}
      transition={{ duration: 0.1 }}
      className={[
        'inline-flex items-center justify-center gap-2 font-medium tracking-wide',
        'transition-all duration-150 select-none outline-none',
        'focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:ring-offset-1 focus-visible:ring-offset-black',
        'disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      ].join(' ')}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Spinner size={size === 'lg' ? 'md' : 'sm'} /> : icon}
      {children}
    </motion.button>
  )
})
