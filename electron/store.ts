import Store from 'electron-store'
import type { AppSettings, UserData } from './types'

interface StoreSchema {
  settings: AppSettings
  userData: UserData
}

const defaultSettings: AppSettings = {
  theme: 'system',
  language: 'zh-CN',
  autoStart: false,
  windowBounds: {
    width: 1200,
    height: 800
  }
}

const defaultUserData: UserData = {
  recentFiles: [],
  lastOpenedDir: '',
  preferences: {}
}

class AppStore {
  private store: Store<StoreSchema>

  constructor() {
    this.store = new Store<StoreSchema>({
      name: 'app-store',
      defaults: {
        settings: defaultSettings,
        userData: defaultUserData
      },
      encryptionKey: 'your-encryption-key-change-in-production'
    })
  }

  getSettings(): AppSettings {
    return this.store.get('settings')
  }

  setSettings(settings: Partial<AppSettings>): void {
    const currentSettings = this.getSettings()
    this.store.set('settings', { ...currentSettings, ...settings })
  }

  updateSetting<K extends keyof AppSettings>(key: K, value: AppSettings[K]): void {
    this.store.set(`settings.${key}`, value)
  }

  getUserData(): UserData {
    return this.store.get('userData')
  }

  setUserData(userData: Partial<UserData>): void {
    const currentData = this.getUserData()
    this.store.set('userData', { ...currentData, ...userData })
  }

  updateUserData<K extends keyof UserData>(key: K, value: UserData[K]): void {
    this.store.set(`userData.${key}`, value)
  }

  get<T>(key: string): T | undefined {
    return this.store.get(key as keyof StoreSchema) as T | undefined
  }

  set<T>(key: string, value: T): void {
    this.store.set(key as keyof StoreSchema, value as never)
  }

  delete(key: string): void {
    this.store.delete(key as keyof StoreSchema)
  }

  clear(): void {
    this.store.clear()
  }

  has(key: string): boolean {
    return this.store.has(key as keyof StoreSchema)
  }

  getPath(): string {
    return this.store.path
  }

  addRecentFile(filePath: string): void {
    const userData = this.getUserData()
    const recentFiles = userData.recentFiles.filter(f => f !== filePath)
    recentFiles.unshift(filePath)
    const limitedFiles = recentFiles.slice(0, 10)
    this.updateUserData('recentFiles', limitedFiles)
  }

  clearRecentFiles(): void {
    this.updateUserData('recentFiles', [])
  }
}

export const appStore = new AppStore()
export default AppStore
