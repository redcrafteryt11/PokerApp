import React, { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useUIStore, type ToastMessage } from '@/store/ui-store'

const TYPE_STYLES = {
  info:    'border-[#2a2a2a] text-gray-300',
  success: 'border-green-900 text-green-400',
  error:   'border-red-900 text-red-400',
}

function Toast({ toast }: { toast: ToastMessage }) {
  const removeToast = useUIStore(s => s.removeToast)

  useEffect(() => {
    const t = setTimeout(() => removeToast(toast.id), 3000)
    return () => clearTimeout(t)
  }, [toast.id, removeToast])

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 40, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 40, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      onClick={() => removeToast(toast.id)}
      className={`flex items-center gap-3 px-4 py-3 bg-[#111] border rounded-xl text-xs cursor-pointer select-none shadow-xl ${TYPE_STYLES[toast.type]}`}
    >
      {toast.message}
    </motion.div>
  )
}

export function ToastContainer() {
  const toasts = useUIStore(s => s.toasts)

  return (
    <div className="fixed top-10 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
      <AnimatePresence mode="popLayout">
        {toasts.map(t => (
          <div key={t.id} className="pointer-events-auto">
            <Toast toast={t} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  )
}
