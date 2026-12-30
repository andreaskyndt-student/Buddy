import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import { Tellers } from '../main/teller'
import { Modus } from '../main/modus'
import { Taak } from '../main/taken'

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

  haalTeller: (): Promise<Tellers> => 
    ipcRenderer.invoke('teller-ophalen'), 
    onTeller: (callback: (tellers: Tellers) => void): (() => void) => {
      const luisteraar = (_: unknown, tellers: Tellers): void => callback(tellers)
      ipcRenderer.on('teller', luisteraar)
      return () => {
        ipcRenderer.removeListener('teller', luisteraar)
      }
   },

  haalTaken: (): Promise<Taak[]> =>
    ipcRenderer.invoke('taken-ophalen'),
    bewaarTaken: (taken: Taak[]): void =>
    ipcRenderer.send('taken-bewaren', taken),
  
   wisselJaagmodus: (): void => 
    ipcRenderer.send('jaagmodus-wissel'),
    onModus: (callback: (modus: Modus) => void): (() => void) => {
      const luisteraar = (_: unknown, modus: Modus): void => callback(modus)
      ipcRenderer.on('modus', luisteraar)
      return () => ipcRenderer.removeListener('modus', luisteraar)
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
