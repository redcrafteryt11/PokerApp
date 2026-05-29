import React from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export const Input = React.memo(function Input({ label, error, className = '', id, ...props }: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label htmlFor={inputId} className="text-xs text-gray-400 tracking-wider uppercase">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={[
          'w-full bg-[#111] border border-[#2a2a2a] rounded-lg px-4 py-2.5',
          'text-sm text-white placeholder-gray-600',
          'outline-none transition-colors duration-150',
          'focus:border-white/40 focus:bg-[#151515]',
          error ? 'border-red-800 focus:border-red-500' : '',
          className,
        ].join(' ')}
        {...props}
      />
      {error && <span className="text-xs text-red-400">{error}</span>}
    </div>
  )
})
