import { ElectronAPI } from '@electron-toolkit/preload'

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      sleepStart: () => void
      sleep: () => void
      onWater: (callback: () => void) => () => void
      haalTeller: () => Promise<Tellers>
      haalTaken: () => Promise<Taak[]>
      bewaarTaken: (taken: Taak[]) => void
      onTeller: (callback: (tellers: Tellers) => void) => () => void
      wisselJaagmodus: () => void
      onModus: (callback: (modus: Modus) => void) => () => void
    }
  }

  interface Tellers {
    kills: number
    diamonds: number
  }

  type Modus = 'gewoon' | 'jagen' | 'werken'

  type Taak = {
    id: number
    titel: string
    klaar: boolean
  }
}
