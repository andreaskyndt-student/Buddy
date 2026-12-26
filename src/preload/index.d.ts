import { ElectronAPI } from '@electron-toolkit/preload'

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      sleepStart: () => void
      sleep: () => void
      onWater: (callback: () => void) => () => void
    }
  }
}
