import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {
  sleepStart: (): void =>
    ipcRenderer.send('sleep-start'),
  sleep: (): void =>
    ipcRenderer.send('sleep'),

  onWater: (callback: () => void): (() => void) => {
    const listener = (): void => callback()
    ipcRenderer.on('water', listener)
    return () => {
      ipcRenderer.removeListener('water', listener)
    }
  },

  haalTeller: (): Promise<number> => 
    ipcRenderer.invoke('teller-ophalen'), 
    onTeller: (callback: (aantal: number) => void): (() => void) => {
      const luisteraar = (_: unknown, aantal: number): void => callback(aantal)
      ipcRenderer.on('teller', luisteraar)
      return () => {
        ipcRenderer.removeListener('teller', luisteraar)
      }
   },
  
   wisselJaagmodues: (): void => 
    ipcRenderer.send('jaagmodus-wissel'),
    onJaagmodus: (callback: (aan: boolean) => void): (() => void) => {
      const luisteraar = (_: unknown, aan: boolean): void => callback(aan)
      ipcRenderer.on('jaagmodus', luisteraar)
      return () => ipcRenderer.removeListener('jaagmodus', luisteraar)
    },
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
