import { ElectronAPI } from '@electron-toolkit/preload'

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      sleepStart: () => void
      sleep: () => void
      onWater: (callback: () => void) => () => void
      haalTeller: () => Promise<Tellers>
      onTeller: (callback: (tellers: Tellers) => void) => () => void
      wisselJaagmodus: () => void
      onJaagmodus: (callback: (aan: boolean) => void) => () => void
    }
  }
  interface Tellers {
    kills: number
    diamonds: number
  }
}
