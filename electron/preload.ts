import { contextBridge, ipcRenderer } from 'electron'

export interface ElectronAPI {
  store: {
    getSettings: () => Promise<import('./types').AppSettings>
    setSettings: (settings: Partial<import('./types').AppSettings>) => Promise<void>
    getUserData: () => Promise<import('./types').UserData>
    setUserData: (userData: Partial<import('./types').UserData>) => Promise<void>
    get: (key: string) => Promise<unknown>
    set: (key: string, value: unknown) => Promise<void>
    delete: (key: string) => Promise<void>
    has: (key: string) => Promise<boolean>
    clear: () => Promise<void>
    addRecentFile: (filePath: string) => Promise<void>
    clearRecentFiles: () => Promise<void>
  }
  window: {
    create: (name: string, config?: { width?: number; height?: number; title?: string }) => Promise<void>
    minimize: (name: string) => Promise<boolean>
    maximize: (name: string) => Promise<boolean>
    close: (name: string) => Promise<boolean>
    getBounds: (name: string) => Promise<{ x: number; y: number; width: number; height: number } | null>
    setBounds: (name: string, bounds: { x?: number; y?: number; width?: number; height?: number }) => Promise<boolean>
    getAllNames: () => Promise<string[]>
  }
  dialog: {
    openDirectory: () => Promise<string | null>
    openFile: (filters?: { name: string; extensions: string[] }[]) => Promise<string | null>
    saveFile: (defaultName?: string) => Promise<string | null>
  }
  fs: {
    readDirectory: (dirPath: string) => Promise<import('./types').FileInfo[]>
    readFile: (filePath: string) => Promise<string>
    writeFile: (filePath: string, content: string) => Promise<void>
    exists: (filePath: string) => Promise<boolean>
    delete: (filePath: string) => Promise<void>
    createDirectory: (dirPath: string) => Promise<void>
  }
  app: {
    getVersion: () => Promise<string>
    getPath: (name: 'home' | 'appData' | 'userData' | 'temp' | 'desktop' | 'documents') => Promise<string>
    quit: () => Promise<void>
  }
}

const electronAPI: ElectronAPI = {
  store: {
    getSettings: () => ipcRenderer.invoke('store:getSettings'),
    setSettings: (settings) => ipcRenderer.invoke('store:setSettings', settings),
    getUserData: () => ipcRenderer.invoke('store:getUserData'),
    setUserData: (userData) => ipcRenderer.invoke('store:setUserData', userData),
    get: (key) => ipcRenderer.invoke('store:get', key),
    set: (key, value) => ipcRenderer.invoke('store:set', key, value),
    delete: (key) => ipcRenderer.invoke('store:delete', key),
    has: (key) => ipcRenderer.invoke('store:has', key),
    clear: () => ipcRenderer.invoke('store:clear'),
    addRecentFile: (filePath) => ipcRenderer.invoke('store:addRecentFile', filePath),
    clearRecentFiles: () => ipcRenderer.invoke('store:clearRecentFiles')
  },
  window: {
    create: (name, config) => ipcRenderer.invoke('window:create', name, config),
    minimize: (name) => ipcRenderer.invoke('window:minimize', name),
    maximize: (name) => ipcRenderer.invoke('window:maximize', name),
    close: (name) => ipcRenderer.invoke('window:close', name),
    getBounds: (name) => ipcRenderer.invoke('window:getBounds', name),
    setBounds: (name, bounds) => ipcRenderer.invoke('window:setBounds', name, bounds),
    getAllNames: () => ipcRenderer.invoke('window:getAllNames')
  },
  dialog: {
    openDirectory: () => ipcRenderer.invoke('dialog:openDirectory'),
    openFile: (filters) => ipcRenderer.invoke('dialog:openFile', filters),
    saveFile: (defaultName) => ipcRenderer.invoke('dialog:saveFile', defaultName)
  },
  fs: {
    readDirectory: (dirPath) => ipcRenderer.invoke('fs:readDirectory', dirPath),
    readFile: (filePath) => ipcRenderer.invoke('fs:readFile', filePath),
    writeFile: (filePath, content) => ipcRenderer.invoke('fs:writeFile', filePath, content),
    exists: (filePath) => ipcRenderer.invoke('fs:exists', filePath),
    delete: (filePath) => ipcRenderer.invoke('fs:delete', filePath),
    createDirectory: (dirPath) => ipcRenderer.invoke('fs:createDirectory', dirPath)
  },
  app: {
    getVersion: () => ipcRenderer.invoke('app:getVersion'),
    getPath: (name) => ipcRenderer.invoke('app:getPath', name),
    quit: () => ipcRenderer.invoke('app:quit')
  }
}

contextBridge.exposeInMainWorld('electronAPI', electronAPI)
