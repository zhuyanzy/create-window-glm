export interface WindowConfig {
  name: string
  width: number
  height: number
  minWidth?: number
  minHeight?: number
  resizable?: boolean
  title?: string
  url?: string
  parentId?: number
}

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
