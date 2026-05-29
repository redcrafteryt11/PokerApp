import React, { useState } from 'react'
import { Button } from '@/components/shared/Button'

interface BetSliderProps {
  min: number
  max: number
  bigBlind: number
  onConfirm: (amount: number) => void
  onCancel: () => void
}

export function BetSlider({ min, max, bigBlind, onConfirm, onCancel }: BetSliderProps) {
  const [value, setValue] = useState(Math.min(min * 2, max))

  const step = bigBlind

  const presets = [
    { label: '2x', amount: Math.min(min * 2, max) },
    { label: '3x', amount: Math.min(min * 3, max) },
    { label: 'Half', amount: Math.min(Math.floor(max * 0.5), max) },
    { label: 'Pot', amount: Math.min(max, max) },
  ].filter(p => p.amount >= min && p.amount <= max)

  return (
    <div className="flex flex-col gap-3 w-full">
      {/* Amount display */}
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500 uppercase tracking-wider">Raise to</span>
        <span className="text-lg font-semibold text-white tabular-nums">{value.toLocaleString()}</span>
      </div>

      {/* Slider */}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => setValue(Number(e.target.value))}
        className="w-full accent-white h-1 rounded-full cursor-pointer"
      />

      {/* Quick presets */}
      <div className="flex gap-2">
        {presets.map(p => (
          <button
            key={p.label}
            onClick={() => setValue(p.amount)}
            className="flex-1 text-xs py-1 rounded border border-[#2a2a2a] text-gray-400 hover:border-white/40 hover:text-white transition-colors duration-150"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Button variant="ghost" size="sm" className="flex-1" onClick={onCancel}>Cancel</Button>
        <Button variant="primary" size="sm" className="flex-1" onClick={() => onConfirm(value)}>
          Raise {value.toLocaleString()}
        </Button>
      </div>
    </div>
  )
}
