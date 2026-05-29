import React from 'react'

interface CardBackProps {
  className?: string
  width?: number
  height?: number
}

export const CardBack = React.memo(function CardBack({ className = '', width = 56, height = 80 }: CardBackProps) {
  return (
    <div
      className={`rounded-lg border border-[#2a2a2a] bg-[#111] flex items-center justify-center overflow-hidden ${className}`}
      style={{ width, height }}
    >
      {/* Subtle diamond grid pattern */}
      <svg width={width} height={height} className="opacity-20">
        <defs>
          <pattern id="diamond" x="0" y="0" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M5 0 L10 5 L5 10 L0 5 Z" fill="none" stroke="#888" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width={width} height={height} fill="url(#diamond)" />
      </svg>
    </div>
  )
})
