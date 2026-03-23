export interface AppSettings {
  theme: 'light' | 'dark' | 'system'
  language: string
  autoStart: boolean
  windowBounds?: {
    width: number
    height: number
    x?: number
    y?: number
  }
}

export interface UserData {
  recentFiles: string[]
  lastOpenedDir: string
  preferences: Record<string, unknown>
}

export interface FileInfo {
  name: string
  path: string
  isDirectory: boolean
  size: number
  modifiedTime: string
  extension: string
}

export interface ElectronAPI {
  store: {
    getSettings: () => Promise<AppSettings>
    setSettings: (settings: Partial<AppSettings>) => Promise<void>
    getUserData: () => Promise<UserData>
    setUserData: (userData: Partial<UserData>) => Promise<void>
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
    readDirectory: (dirPath: string) => Promise<FileInfo[]>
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

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
