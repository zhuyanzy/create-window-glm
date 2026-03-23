import { ref, computed, type Ref, type ComputedRef } from 'vue'
import type { FileInfo } from '../types'

interface FileBrowserState {
  currentPath: string
  files: FileInfo[]
  selectedFile: FileInfo | null
  isLoading: boolean
  error: string | null
}

export function useFileSystem() {
  const state = ref<FileBrowserState>({
    currentPath: '',
    files: [],
    selectedFile: null,
    isLoading: false,
    error: null
  })

  const currentPath: ComputedRef<string> = computed(() => state.value.currentPath)
  const files: ComputedRef<FileInfo[]> = computed(() => state.value.files)
  const selectedFile: ComputedRef<FileInfo | null> = computed(() => state.value.selectedFile)
  const isLoading: ComputedRef<boolean> = computed(() => state.value.isLoading)
  const error: ComputedRef<string | null> = computed(() => state.value.error)

  async function selectDirectory(): Promise<string | null> {
    try {
      state.value.isLoading = true
      state.value.error = null
      
      const dirPath = await window.electronAPI.dialog.openDirectory()
      
      if (dirPath) {
        await readDirectory(dirPath)
        return dirPath
      }
      
      return null
    } catch (err) {
      state.value.error = err instanceof Error ? err.message : '选择目录失败'
      return null
    } finally {
      state.value.isLoading = false
    }
  }

  async function readDirectory(dirPath: string): Promise<FileInfo[]> {
    try {
      state.value.isLoading = true
      state.value.error = null
      
      const fileList = await window.electronAPI.fs.readDirectory(dirPath)
      
      state.value.currentPath = dirPath
      state.value.files = fileList
      state.value.selectedFile = null
      
      return fileList
    } catch (err) {
      state.value.error = err instanceof Error ? err.message : '读取目录失败'
      state.value.files = []
      return []
    } finally {
      state.value.isLoading = false
    }
  }

  async function selectFile(filters?: { name: string; extensions: string[] }[]): Promise<string | null> {
    try {
      state.value.isLoading = true
      state.value.error = null
      
      const filePath = await window.electronAPI.dialog.openFile(filters)
      return filePath
    } catch (err) {
      state.value.error = err instanceof Error ? err.message : '选择文件失败'
      return null
    } finally {
      state.value.isLoading = false
    }
  }

  async function readFile(filePath: string): Promise<string> {
    try {
      state.value.isLoading = true
      state.value.error = null
      
      const content = await window.electronAPI.fs.readFile(filePath)
      return content
    } catch (err) {
      state.value.error = err instanceof Error ? err.message : '读取文件失败'
      throw err
    } finally {
      state.value.isLoading = false
    }
  }

  async function writeFile(filePath: string, content: string): Promise<void> {
    try {
      state.value.isLoading = true
      state.value.error = null
      
      await window.electronAPI.fs.writeFile(filePath, content)
    } catch (err) {
      state.value.error = err instanceof Error ? err.message : '写入文件失败'
      throw err
    } finally {
      state.value.isLoading = false
    }
  }

  async function saveFile(defaultName?: string): Promise<string | null> {
    try {
      state.value.isLoading = true
      state.value.error = null
      
      const filePath = await window.electronAPI.dialog.saveFile(defaultName)
      return filePath
    } catch (err) {
      state.value.error = err instanceof Error ? err.message : '保存文件失败'
      return null
    } finally {
      state.value.isLoading = false
    }
  }

  async function fileExists(filePath: string): Promise<boolean> {
    try {
      return await window.electronAPI.fs.exists(filePath)
    } catch (err) {
      return false
    }
  }

  async function deleteFile(filePath: string): Promise<void> {
    try {
      state.value.isLoading = true
      state.value.error = null
      
      await window.electronAPI.fs.delete(filePath)
      
      if (state.value.currentPath) {
        await readDirectory(state.value.currentPath)
      }
    } catch (err) {
      state.value.error = err instanceof Error ? err.message : '删除失败'
      throw err
    } finally {
      state.value.isLoading = false
    }
  }

  async function createDirectory(dirPath: string): Promise<void> {
    try {
      state.value.isLoading = true
      state.value.error = null
      
      await window.electronAPI.fs.createDirectory(dirPath)
      
      if (state.value.currentPath) {
        await readDirectory(state.value.currentPath)
      }
    } catch (err) {
      state.value.error = err instanceof Error ? err.message : '创建目录失败'
      throw err
    } finally {
      state.value.isLoading = false
    }
  }

  function setSelectedFile(file: FileInfo | null): void {
    state.value.selectedFile = file
  }

  function clearError(): void {
    state.value.error = null
  }

  function formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B'
    
    const units = ['B', 'KB', 'MB', 'GB', 'TB']
    const k = 1024
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + units[i]
  }

  function formatDate(dateString: string): string {
    const date = new Date(dateString)
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return {
    currentPath,
    files,
    selectedFile,
    isLoading,
    error,
    selectDirectory,
    readDirectory,
    selectFile,
    readFile,
    writeFile,
    saveFile,
    fileExists,
    deleteFile,
    createDirectory,
    setSelectedFile,
    clearError,
    formatFileSize,
    formatDate
  }
}
