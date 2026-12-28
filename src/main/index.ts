import { app, shell, BrowserWindow, ipcMain, screen, globalShortcut } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { leesTeller, wijzigTeller } from './teller'
import icon from '../../resources/icon.png?asset'

const WATER_INTERVAL = 30 * 60_000
const BREEDTE = 128
const HOOGTE = 176

const TOETS_PLUS_KILLS = 'numadd'
const TOETS_MIN_KILLS = 'numsub'
const TOETS_PLUS_DIAMONDS = 'Alt+numadd'
const TOETS_MIN_DIAMONDS = 'Alt+numsub'
const TOETS_JAAGMODUS = 'Alt+J'

function createWindow(): void {
  const { workArea } = screen.getPrimaryDisplay()
  const mainWindow = new BrowserWindow({
    name: 'buddy',
    windowStatePersistence: { bounds: true, displayMode: false },
    x: workArea.x + workArea.width - BREEDTE - 16,
    y: workArea.y + workArea.height - HOOGTE,
    width: BREEDTE,
    height: HOOGTE,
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

  let greep = { x: 0, y:0 }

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
      width: BREEDTE,
      height: HOOGTE
    })
  })

  mainWindow.webContents.ipc.handle('teller-ophalen', () => leesTeller())

  const tel = (verschil: number, soort: 'kills' | 'diamonds'): void => {
    mainWindow.webContents.send('teller', wijzigTeller(verschil, soort))
  }

  const registreer = (toets: string, actie: () => void): void => {
    if(!globalShortcut.register(toets, actie))
      console.warn(`Kon de toetscombinatie ${toets} niet registreren`)
  }

  let jaagmodus = false

  const wisselJaagmodus = (): void => {
    jaagmodus = !jaagmodus
    if (jaagmodus) {
      registreer(TOETS_PLUS_KILLS, () => tel(1, 'kills'))
      registreer(TOETS_MIN_KILLS, () => tel(-1, 'kills'))
      registreer(TOETS_PLUS_DIAMONDS, () => { 
        tel(1, 'diamonds') 
        tel(1, 'kills') })
      registreer(TOETS_MIN_DIAMONDS, () => { 
        tel(-1, 'diamonds')
        tel(-1, 'kills')
      })
    } else {
      globalShortcut.unregister(TOETS_PLUS_KILLS)
      globalShortcut.unregister(TOETS_MIN_KILLS)
      globalShortcut.unregister(TOETS_PLUS_DIAMONDS)
      globalShortcut.unregister(TOETS_MIN_DIAMONDS)
    }

    mainWindow.webContents.send('jaagmodus', jaagmodus)
  }

  registreer(TOETS_JAAGMODUS, wisselJaagmodus)
  mainWindow.webContents.ipc.on('jaagmodus-wissel', wisselJaagmodus)

  mainWindow.on('closed', () => globalShortcut.unregisterAll())

  const waterTimer = setInterval(() =>
    mainWindow.webContents.send('water'),
    WATER_INTERVAL)
    mainWindow.on('closed', () => clearInterval(waterTimer)
  )

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
    mainWindow.setSize(BREEDTE, HOOGTE)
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
