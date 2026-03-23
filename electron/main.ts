import { app, BrowserWindow } from 'electron'
import { windowManager } from './WindowManager'
import { setupIpcHandlers } from './ipc'
import { appStore } from './store'

let mainWindow: BrowserWindow | null = null

function restoreWindowBounds(): void {
  const settings = appStore.getSettings()
  if (settings.windowBounds) {
    const bounds = settings.windowBounds
    const mainWindow = windowManager.getWindow('main')
    if (mainWindow && bounds.width && bounds.height) {
      mainWindow.setSize(bounds.width, bounds.height)
      if (bounds.x !== undefined && bounds.y !== undefined) {
        mainWindow.setPosition(bounds.x, bounds.y)
      }
    }
  }
}

function saveWindowBounds(): void {
  const bounds = windowManager.getWindowBounds('main')
  if (bounds) {
    appStore.updateSetting('windowBounds', bounds)
  }
}

function createWindow(): void {
  mainWindow = windowManager.createMainWindow()
  
  mainWindow.on('close', () => {
    saveWindowBounds()
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

app.whenReady().then(() => {
  setupIpcHandlers()
  createWindow()
  restoreWindowBounds()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('before-quit', () => {
  saveWindowBounds()
})
