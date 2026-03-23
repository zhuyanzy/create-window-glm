import { ipcMain, dialog, app } from 'electron'
import { windowManager } from './WindowManager'
import { appStore } from './store'
import * as fs from 'fs'
import * as path from 'path'
import type { AppSettings, UserData, FileInfo } from './types'

export function setupIpcHandlers(): void {
  ipcMain.handle('store:getSettings', (): AppSettings => {
    return appStore.getSettings()
  })

  ipcMain.handle('store:setSettings', (_event, settings: Partial<AppSettings>): void => {
    appStore.setSettings(settings)
  })

  ipcMain.handle('store:getUserData', (): UserData => {
    return appStore.getUserData()
  })

  ipcMain.handle('store:setUserData', (_event, userData: Partial<UserData>): void => {
    appStore.setUserData(userData)
  })

  ipcMain.handle('store:get', (_event, key: string) => {
    return appStore.get(key)
  })

  ipcMain.handle('store:set', (_event, key: string, value: unknown) => {
    appStore.set(key, value)
  })

  ipcMain.handle('store:delete', (_event, key: string) => {
    appStore.delete(key)
  })

  ipcMain.handle('store:has', (_event, key: string): boolean => {
    return appStore.has(key)
  })

  ipcMain.handle('store:clear', () => {
    appStore.clear()
  })

  ipcMain.handle('store:addRecentFile', (_event, filePath: string) => {
    appStore.addRecentFile(filePath)
  })

  ipcMain.handle('store:clearRecentFiles', () => {
    appStore.clearRecentFiles()
  })

  ipcMain.handle('window:create', (_event, name: string, config?: { width?: number; height?: number; title?: string }) => {
    if (name === 'settings') {
      return windowManager.createSettingsWindow()
    }
    return windowManager.createChildWindow(name, config || {})
  })

  ipcMain.handle('window:minimize', (_event, name: string): boolean => {
    return windowManager.minimize(name)
  })

  ipcMain.handle('window:maximize', (_event, name: string): boolean => {
    return windowManager.maximize(name)
  })

  ipcMain.handle('window:close', (_event, name: string): boolean => {
    return windowManager.close(name)
  })

  ipcMain.handle('window:getBounds', (_event, name: string) => {
    return windowManager.getWindowBounds(name)
  })

  ipcMain.handle('window:setBounds', (_event, name: string, bounds: { x?: number; y?: number; width?: number; height?: number }) => {
    return windowManager.setWindowBounds(name, bounds)
  })

  ipcMain.handle('window:getAllNames', (): string[] => {
    return windowManager.getAllWindowNames()
  })

  ipcMain.handle('dialog:openDirectory', async (): Promise<string | null> => {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory', 'createDirectory'],
      title: '选择文件夹'
    })
    
    if (result.canceled || result.filePaths.length === 0) {
      return null
    }
    
    return result.filePaths[0]
  })

  ipcMain.handle('dialog:openFile', async (_event, filters?: { name: string; extensions: string[] }[]): Promise<string | null> => {
    const result = await dialog.showOpenDialog({
      properties: ['openFile'],
      filters: filters || [],
      title: '选择文件'
    })
    
    if (result.canceled || result.filePaths.length === 0) {
      return null
    }
    
    return result.filePaths[0]
  })

  ipcMain.handle('dialog:saveFile', async (_event, defaultName?: string): Promise<string | null> => {
    const result = await dialog.showSaveDialog({
      defaultPath: defaultName,
      title: '保存文件'
    })
    
    if (result.canceled || !result.filePath) {
      return null
    }
    
    return result.filePath
  })

  ipcMain.handle('fs:readDirectory', async (_event, dirPath: string): Promise<FileInfo[]> => {
    try {
      if (!fs.existsSync(dirPath)) {
        throw new Error('目录不存在')
      }

      const stats = fs.statSync(dirPath)
      if (!stats.isDirectory()) {
        throw new Error('路径不是目录')
      }

      const files = fs.readdirSync(dirPath)
      const fileInfos: FileInfo[] = files.map(file => {
        const fullPath = path.join(dirPath, file)
        try {
          const fileStats = fs.statSync(fullPath)
          return {
            name: file,
            path: fullPath,
            isDirectory: fileStats.isDirectory(),
            size: fileStats.size,
            modifiedTime: fileStats.mtime.toISOString(),
            extension: path.extname(file)
          }
        } catch {
          return {
            name: file,
            path: fullPath,
            isDirectory: false,
            size: 0,
            modifiedTime: new Date().toISOString(),
            extension: path.extname(file)
          }
        }
      })

      return fileInfos.sort((a, b) => {
        if (a.isDirectory && !b.isDirectory) return -1
        if (!a.isDirectory && b.isDirectory) return 1
        return a.name.localeCompare(b.name)
      })
    } catch (error) {
      throw error
    }
  })

  ipcMain.handle('fs:readFile', async (_event, filePath: string): Promise<string> => {
    try {
      const content = fs.readFileSync(filePath, 'utf-8')
      return content
    } catch (error) {
      throw error
    }
  })

  ipcMain.handle('fs:writeFile', async (_event, filePath: string, content: string): Promise<void> => {
    try {
      fs.writeFileSync(filePath, content, 'utf-8')
    } catch (error) {
      throw error
    }
  })

  ipcMain.handle('fs:exists', (_event, filePath: string): boolean => {
    return fs.existsSync(filePath)
  })

  ipcMain.handle('fs:delete', (_event, filePath: string): void => {
    try {
      if (fs.statSync(filePath).isDirectory()) {
        fs.rmSync(filePath, { recursive: true })
      } else {
        fs.unlinkSync(filePath)
      }
    } catch (error) {
      throw error
    }
  })

  ipcMain.handle('fs:createDirectory', (_event, dirPath: string): void => {
    try {
      fs.mkdirSync(dirPath, { recursive: true })
    } catch (error) {
      throw error
    }
  })

  ipcMain.handle('app:getVersion', (): string => {
    return app.getVersion()
  })

  ipcMain.handle('app:getPath', (_event, name: 'home' | 'appData' | 'userData' | 'temp' | 'desktop' | 'documents'): string => {
    return app.getPath(name)
  })

  ipcMain.handle('app:quit', () => {
    app.quit()
  })
}
