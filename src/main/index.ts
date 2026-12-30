import { app, shell, BrowserWindow, ipcMain, screen } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { leesTeller, wijzigTeller } from './teller'
import { UiohookKey } from 'uiohook-napi'
import { startToetsen, stopToetsen } from './toetsen'
import icon from '../../resources/icon.png?asset'
import { Modus } from './modus'
import { bewaarTaken, leesTaken, Taak } from './taken'

const WATER_INTERVAL = 30 * 60_000
const BREEDTE = 128
const BORD = 164
const HOOGTE_WERKEN = 188

function createWindow(): void {
  const { workArea } = screen.getPrimaryDisplay()
  const mainWindow = new BrowserWindow({
    name: 'buddy',
    windowStatePersistence: { bounds: true, displayMode: false },
    x: workArea.x + workArea.width - BREEDTE - BORD - 16,
    y: workArea.y + workArea.height - HOOGTE_WERKEN,
    width: BREEDTE + BORD,
    height: HOOGTE_WERKEN,
    transparent: true,
    frame: false,
    resizable: false,
    maximizable: false,
    alwaysOnTop: true,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.setAlwaysOnTop(true, 'screen-saver')

  let greep = { x: 0, y:0 }
  let grootte = { breedte: BREEDTE + BORD, hoogte: HOOGTE_WERKEN }

  mainWindow.webContents.ipc.on('sleep-start', () => {
    const muis = screen.getCursorScreenPoint()
    const [x, y] = mainWindow.getPosition()
    greep = { x: muis.x - x, y: muis.y - y }
  })

  mainWindow.webContents.ipc.on('sleep', () => {
    const muis = screen.getCursorScreenPoint()
    mainWindow.setBounds({
      x: muis.x - greep.x,
      y: muis.y - greep.y,
      width: grootte.breedte,
      height: grootte.hoogte
    })
  })

  mainWindow.webContents.ipc.handle('taken-ophalen', () => leesTaken())
  mainWindow.webContents.ipc.on('taken-bewaren', (_, taken: Taak[]) => bewaarTaken(taken))
  
  mainWindow.webContents.ipc.handle('teller-ophalen', () => leesTeller())

  const tel = (verschil: number, soort: 'kills' | 'diamonds'): void => {
    mainWindow.webContents.send('teller', wijzigTeller(verschil, soort))
  }

  const zetGrootte = (breedte: number, hoogte: number): void => {
    const nu = mainWindow.getBounds()
    grootte = { breedte, hoogte }
    mainWindow.setBounds({
      x: nu.x + nu.width - breedte,
      y: nu.y + nu.height - hoogte,
      width: breedte,
      height: hoogte
    })
  }

  const toonBord = (aan: boolean): void => {
    mainWindow.setShape([
      aan ? { x: 0, y: 0, width: BORD + BREEDTE, height: HOOGTE_WERKEN } : { x: BORD, y: 0, width: BREEDTE, height: HOOGTE_WERKEN }
    ])
  }
  
  let modus: Modus = 'gewoon'

  const wisselModus = (gekozen: Modus): void => {
    if (gekozen === modus) {
      modus = 'gewoon'
    } else {
      modus = gekozen
    }

    toonBord(modus === 'werken')

    mainWindow.webContents.send('modus', modus)
  }

  startToetsen((toets, alt) => {
    if (alt && toets === UiohookKey.J)
      wisselModus('jagen')
    if (alt && toets === UiohookKey.W)
      wisselModus('werken')
    if (modus !== 'jagen') return

    if (toets === UiohookKey.NumpadAdd) {
      tel(1, 'kills')
      if (alt) tel(1, 'diamonds')
    }

    if (toets === UiohookKey.NumpadSubtract) {
      tel(-1, 'kills')
      if (alt) tel(-1, 'diamonds')
    }
  })
  mainWindow.on('closed', stopToetsen)

  mainWindow.webContents.ipc.on('jaagmodus-wissel', () => wisselModus('jagen'))

  const waterTimer = setInterval(() =>
    mainWindow.webContents.send('water'),
    WATER_INTERVAL)
    mainWindow.on('closed', () => clearInterval(waterTimer)
  )

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
    zetGrootte(BREEDTE + BORD, HOOGTE_WERKEN)
    toonBord(false)
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.commandLine.appendSwitch('force-device-scale-factor', '1')

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.electron')

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // IPC test
  ipcMain.on('ping', () => console.log('pong'))

  createWindow()

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.
