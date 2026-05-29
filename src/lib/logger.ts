type LogLevel = 'debug' | 'info' | 'warn' | 'error'

// Works in both Node.js (process.env) and browser (Vite replaces process.env.NODE_ENV)
const isDev = process.env['NODE_ENV'] !== 'production'

const COLORS: Record<LogLevel, string> = {
  debug: '#888',
  info: '#aaa',
  warn: '#facc15',
  error: '#f87171',
}

const isBrowser = typeof (globalThis as Record<string, unknown>)['window'] !== 'undefined'

function log(level: LogLevel, context: string, message: string, data?: unknown): void {
  if (!isDev && level === 'debug') return

  const prefix = `[${context}]`

  if (isBrowser) {
    const style = `color: ${COLORS[level]}`
    if (data !== undefined) {
      console[level](`%c${prefix} ${message}`, style, data)
    } else {
      console[level](`%c${prefix} ${message}`, style)
    }
  } else {
    if (data !== undefined) {
      console[level](prefix, message, data)
    } else {
      console[level](prefix, message)
    }
  }
}

export function createLogger(context: string) {
  return {
    debug: (msg: string, data?: unknown) => log('debug', context, msg, data),
    info:  (msg: string, data?: unknown) => log('info',  context, msg, data),
    warn:  (msg: string, data?: unknown) => log('warn',  context, msg, data),
    error: (msg: string, data?: unknown) => log('error', context, msg, data),
  }
}

export type Logger = ReturnType<typeof createLogger>
