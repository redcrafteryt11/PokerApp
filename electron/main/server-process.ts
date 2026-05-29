import { app } from 'electron'
import { join } from 'path'

let serverProcess: import('electron').UtilityProcess | null = null

export function startServerProcess(): void {
  // In development the server runs via `npm run dev:server`
  if (!app.isPackaged) return

  const serverPath = join(process.resourcesPath, 'server', 'index.js')

  try {
    const { utilityProcess } = require('electron')
    serverProcess = utilityProcess.fork(serverPath, [], {
      env: { ...process.env, PORT: '3001', NODE_ENV: 'production' },
    })

    serverProcess!.on('exit', (code: number) => {
      console.error(`[ServerProcess] Exited with code ${code}`)
      serverProcess = null
    })

    console.log('[ServerProcess] Started')
  } catch (err) {
    console.error('[ServerProcess] Failed to start:', err)
  }
}

export function stopServerProcess(): void {
  if (serverProcess) {
    serverProcess.kill()
    serverProcess = null
    console.log('[ServerProcess] Stopped')
  }
}
