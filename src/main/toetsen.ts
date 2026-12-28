import { uIOhook } from 'uiohook-napi'

type BijToets = (toets: number, alt: boolean) => void

export function startToetsen(bijToets: BijToets): void {
  const ingedrukt = new Set<number>()

  uIOhook.on('keydown', (e) => {
    if (ingedrukt.has(e.keycode)) return
    ingedrukt.add(e.keycode)
    bijToets(e.keycode, e.altKey)
  })
  uIOhook.on('keyup', (e) => ingedrukt.delete(e.keycode))

  uIOhook.start()
}

export function stopToetsen(): void {
  uIOhook.removeAllListeners()
  uIOhook.stop()
}