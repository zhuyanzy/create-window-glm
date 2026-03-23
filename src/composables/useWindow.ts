import { ref, computed, type ComputedRef } from 'vue'

export function useWindow() {
  const windowNames = ref<string[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  async function createWindow(name: string, config?: { width?: number; height?: number; title?: string }): Promise<void> {
    try {
      isLoading.value = true
      error.value = null
      
      await window.electronAPI.window.create(name, config)
      await refreshWindowNames()
    } catch (err) {
      error.value = err instanceof Error ? err.message : '创建窗口失败'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function minimizeWindow(name: string): Promise<boolean> {
    try {
      return await window.electronAPI.window.minimize(name)
    } catch (err) {
      error.value = err instanceof Error ? err.message : '最小化窗口失败'
      return false
    }
  }

  async function maximizeWindow(name: string): Promise<boolean> {
    try {
      return await window.electronAPI.window.maximize(name)
    } catch (err) {
      error.value = err instanceof Error ? err.message : '最大化窗口失败'
      return false
    }
  }

  async function closeWindow(name: string): Promise<boolean> {
    try {
      const result = await window.electronAPI.window.close(name)
      await refreshWindowNames()
      return result
    } catch (err) {
      error.value = err instanceof Error ? err.message : '关闭窗口失败'
      return false
    }
  }

  async function getWindowBounds(name: string): Promise<{ x: number; y: number; width: number; height: number } | null> {
    try {
      return await window.electronAPI.window.getBounds(name)
    } catch (err) {
      error.value = err instanceof Error ? err.message : '获取窗口边界失败'
      return null
    }
  }

  async function setWindowBounds(name: string, bounds: { x?: number; y?: number; width?: number; height?: number }): Promise<boolean> {
    try {
      return await window.electronAPI.window.setBounds(name, bounds)
    } catch (err) {
      error.value = err instanceof Error ? err.message : '设置窗口边界失败'
      return false
    }
  }

  async function refreshWindowNames(): Promise<string[]> {
    try {
      windowNames.value = await window.electronAPI.window.getAllNames()
      return windowNames.value
    } catch (err) {
      error.value = err instanceof Error ? err.message : '获取窗口列表失败'
      return []
    }
  }

  async function openSettingsWindow(): Promise<void> {
    await createWindow('settings', {
      width: 600,
      height: 500,
      title: '设置'
    })
  }

  return {
    windowNames: computed(() => windowNames.value) as ComputedRef<string[]>,
    isLoading: computed(() => isLoading.value),
    error: computed(() => error.value),
    createWindow,
    minimizeWindow,
    maximizeWindow,
    closeWindow,
    getWindowBounds,
    setWindowBounds,
    refreshWindowNames,
    openSettingsWindow
  }
}
