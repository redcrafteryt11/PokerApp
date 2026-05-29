import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  minimize:   () => ipcRenderer.invoke('window:minimize'),
  maximize:   () => ipcRenderer.invoke('window:maximize'),
  close:      () => ipcRenderer.invoke('window:close'),
  getVersion: () => ipcRenderer.invoke('app:get-version'),
  platform: process.platform,
})
