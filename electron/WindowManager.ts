import { BrowserWindow, app, screen } from 'electron'
import type { WindowConfig } from './types'

class WindowManager {
  private windows: Map<string, BrowserWindow> = new Map()
  private mainWindow: BrowserWindow | null = null

  createWindow(config: WindowConfig): BrowserWindow {
    const { name, width, height, minWidth, minHeight, resizable, title, url, parentId } = config

    const existingWindow = this.windows.get(name)
    if (existingWindow && !existingWindow.isDestroyed()) {
      existingWindow.focus()
      return existingWindow
    }

    const windowOptions: Electron.BrowserWindowConstructorOptions = {
      width,
      height,
      minWidth: minWidth || 400,
      minHeight: minHeight || 300,
      resizable: resizable !== false,
      title: title || 'Electron Vue3 App',
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        preload: require('path').join(__dirname, 'preload.js'),
        sandbox: false
      },
      show: false,
      frame: true,
      backgroundColor: '#1a1a2e'
    }

    if (parentId !== undefined) {
      const parentWindow = BrowserWindow.fromId(parentId)
      if (parentWindow) {
        windowOptions.parent = parentWindow
        windowOptions.modal = true
      }
    }

    const window = new BrowserWindow(windowOptions)

    window.once('ready-to-show', () => {
      window.show()
    })

    window.on('closed', () => {
      this.windows.delete(name)
      if (name === 'main') {
        this.mainWindow = null
      }
    })

    if (url) {
      window.loadURL(url)
    } else {
      if (process.env.NODE_ENV === 'development') {
        window.loadURL('http://localhost:5173')
        window.webContents.openDevTools()
      } else {
        window.loadFile(require('path').join(__dirname, '../dist/index.html'))
      }
    }

    this.windows.set(name, window)
    
    if (name === 'main') {
      this.mainWindow = window
    }

    return window
  }

  createMainWindow(): BrowserWindow {
    return this.createWindow({
      name: 'main',
      width: 1200,
      height: 800,
      minWidth: 800,
      minHeight: 600,
      title: 'Electron Vue3 App - Main Window'
    })
  }

  createSettingsWindow(parentId?: number): BrowserWindow {
    const mainWindow = this.getMainWindow()
    const effectiveParentId = parentId || (mainWindow ? mainWindow.id : undefined)
    
    return this.createWindow({
      name: 'settings',
      width: 600,
      height: 500,
      minWidth: 500,
      minHeight: 400,
      resizable: true,
      title: 'Settings',
      parentId: effectiveParentId
    })
  }

  createChildWindow(name: string, config: Partial<WindowConfig>): BrowserWindow {
    const mainWindow = this.getMainWindow()
    
    return this.createWindow({
      name,
      width: config.width || 800,
      height: config.height || 600,
      minWidth: config.minWidth || 400,
      minHeight: config.minHeight || 300,
      resizable: config.resizable !== false,
      title: config.title || `Child Window - ${name}`,
      parentId: config.parentId || (mainWindow ? mainWindow.id : undefined)
    })
  }

  getWindow(name: string): BrowserWindow | undefined {
    return this.windows.get(name)
  }

  getMainWindow(): BrowserWindow | null {
    return this.mainWindow
  }

  minimize(name: string): boolean {
    const window = this.windows.get(name)
    if (window && !window.isDestroyed()) {
      window.minimize()
      return true
    }
    return false
  }

  maximize(name: string): boolean {
    const window = this.windows.get(name)
    if (window && !window.isDestroyed()) {
      if (window.isMaximized()) {
        window.unmaximize()
      } else {
        window.maximize()
      }
      return true
    }
    return false
  }

  close(name: string): boolean {
    const window = this.windows.get(name)
    if (window && !window.isDestroyed()) {
      window.close()
      return true
    }
    return false
  }

  closeAll(): void {
    this.windows.forEach((window) => {
      if (!window.isDestroyed()) {
        window.close()
      }
    })
    this.windows.clear()
    this.mainWindow = null
  }

  getWindowCount(): number {
    return this.windows.size
  }

  getAllWindowNames(): string[] {
    return Array.from(this.windows.keys())
  }

  centerWindow(name: string): boolean {
    const window = this.windows.get(name)
    if (window && !window.isDestroyed()) {
      window.center()
      return true
    }
    return false
  }

  setWindowBounds(name: string, bounds: { x?: number; y?: number; width?: number; height?: number }): boolean {
    const window = this.windows.get(name)
    if (window && !window.isDestroyed()) {
      if (bounds.width && bounds.height) {
        window.setSize(bounds.width, bounds.height)
      }
      if (bounds.x !== undefined && bounds.y !== undefined) {
        window.setPosition(bounds.x, bounds.y)
      }
      return true
    }
    return false
  }

  getWindowBounds(name: string): { x: number; y: number; width: number; height: number } | null {
    const window = this.windows.get(name)
    if (window && !window.isDestroyed()) {
      const bounds = window.getBounds()
      return bounds
    }
    return null
  }
}

export const windowManager = new WindowManager()
export default WindowManager
