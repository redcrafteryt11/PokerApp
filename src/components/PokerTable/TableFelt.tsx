import React from 'react'

export const TableFelt = React.memo(function TableFelt() {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      {/* Oval table shape */}
      <div
        className="border border-[#1a1a1a] rounded-[50%]"
        style={{
          width: '70%',
          height: '75%',
          background: 'radial-gradient(ellipse at center, #0a0a0a 0%, #050505 100%)',
          boxShadow: 'inset 0 2px 60px rgba(0,0,0,0.8), 0 0 0 1px #111',
        }}
      />
    </div>
  )
})
