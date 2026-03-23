import { ref, reactive, readonly, type Ref, type DeepReadonly } from 'vue'
import type { AppSettings, UserData } from '../types'

interface AppStoreState {
  settings: AppSettings
  userData: UserData
  isLoading: boolean
  error: string | null
}

const defaultSettings: AppSettings = {
  theme: 'system',
  language: 'zh-CN',
  autoStart: false
}

const defaultUserData: UserData = {
  recentFiles: [],
  lastOpenedDir: '',
  preferences: {}
}

const state = reactive<AppStoreState>({
  settings: { ...defaultSettings },
  userData: { ...defaultUserData },
  isLoading: false,
  error: null
})

let isInitialized = false

export function useAppStore() {
  const isLoading: DeepReadonly<Ref<boolean>> = readonly(ref(state.isLoading))
  const error: DeepReadonly<Ref<string | null>> = readonly(ref(state.error))

  async function initialize(): Promise<void> {
    if (isInitialized) return
    
    state.isLoading = true
    state.error = null
    
    try {
      const settings = await window.electronAPI.store.getSettings()
      const userData = await window.electronAPI.store.getUserData()
      
      state.settings = { ...defaultSettings, ...settings }
      state.userData = { ...defaultUserData, ...userData }
      isInitialized = true
    } catch (err) {
      state.error = err instanceof Error ? err.message : '初始化存储失败'
      console.error('Failed to initialize app store:', err)
    } finally {
      state.isLoading = false
    }
  }

  async function getSettings(): Promise<AppSettings> {
    try {
      const settings = await window.electronAPI.store.getSettings()
      state.settings = { ...defaultSettings, ...settings }
      return state.settings
    } catch (err) {
      state.error = err instanceof Error ? err.message : '获取设置失败'
      throw err
    }
  }

  async function updateSettings(settings: Partial<AppSettings>): Promise<void> {
    try {
      await window.electronAPI.store.setSettings(settings)
      state.settings = { ...state.settings, ...settings }
    } catch (err) {
      state.error = err instanceof Error ? err.message : '更新设置失败'
      throw err
    }
  }

  async function getUserData(): Promise<UserData> {
    try {
      const userData = await window.electronAPI.store.getUserData()
      state.userData = { ...defaultUserData, ...userData }
      return state.userData
    } catch (err) {
      state.error = err instanceof Error ? err.message : '获取用户数据失败'
      throw err
    }
  }

  async function updateUserData(userData: Partial<UserData>): Promise<void> {
    try {
      await window.electronAPI.store.setUserData(userData)
      state.userData = { ...state.userData, ...userData }
    } catch (err) {
      state.error = err instanceof Error ? err.message : '更新用户数据失败'
      throw err
    }
  }

  async function getValue<T>(key: string): Promise<T | undefined> {
    try {
      return await window.electronAPI.store.get(key) as T | undefined
    } catch (err) {
      state.error = err instanceof Error ? err.message : '获取数据失败'
      throw err
    }
  }

  async function setValue(key: string, value: unknown): Promise<void> {
    try {
      await window.electronAPI.store.set(key, value)
    } catch (err) {
      state.error = err instanceof Error ? err.message : '设置数据失败'
      throw err
    }
  }

  async function deleteValue(key: string): Promise<void> {
    try {
      await window.electronAPI.store.delete(key)
    } catch (err) {
      state.error = err instanceof Error ? err.message : '删除数据失败'
      throw err
    }
  }

  async function hasValue(key: string): Promise<boolean> {
    try {
      return await window.electronAPI.store.has(key)
    } catch (err) {
      state.error = err instanceof Error ? err.message : '检查数据失败'
      throw err
    }
  }

  async function clearStore(): Promise<void> {
    try {
      await window.electronAPI.store.clear()
      state.settings = { ...defaultSettings }
      state.userData = { ...defaultUserData }
    } catch (err) {
      state.error = err instanceof Error ? err.message : '清空存储失败'
      throw err
    }
  }

  async function addRecentFile(filePath: string): Promise<void> {
    try {
      await window.electronAPI.store.addRecentFile(filePath)
      await getUserData()
    } catch (err) {
      state.error = err instanceof Error ? err.message : '添加最近文件失败'
      throw err
    }
  }

  async function clearRecentFiles(): Promise<void> {
    try {
      await window.electronAPI.store.clearRecentFiles()
      state.userData.recentFiles = []
    } catch (err) {
      state.error = err instanceof Error ? err.message : '清除最近文件失败'
      throw err
    }
  }

  function setTheme(theme: 'light' | 'dark' | 'system'): void {
    updateSettings({ theme })
    applyTheme(theme)
  }

  function applyTheme(theme: 'light' | 'dark' | 'system'): void {
    const root = document.documentElement
    
    if (theme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      root.classList.toggle('dark', prefersDark)
    } else {
      root.classList.toggle('dark', theme === 'dark')
    }
  }

  return {
    settings: readonly(ref(state.settings)),
    userData: readonly(ref(state.userData)),
    isLoading,
    error,
    initialize,
    getSettings,
    updateSettings,
    getUserData,
    updateUserData,
    getValue,
    setValue,
    deleteValue,
    hasValue,
    clearStore,
    addRecentFile,
    clearRecentFiles,
    setTheme,
    applyTheme
  }
}
