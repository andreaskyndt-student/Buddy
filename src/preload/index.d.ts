import { ElectronAPI } from '@electron-toolkit/preload'

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      sleepStart: () => void
      sleep: () => void
      onWater: (callback: () => void) => () => void
      haalTeller: () => Promise<number>
      onTeller: (callback: (aantal: number) => void) => () => void
      wisselJaagmodus: () => void
      onJaagmodus: (callback: (aan: boolean) => void) => () => void
    }
  }
}
