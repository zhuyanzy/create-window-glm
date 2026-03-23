<template>
  <div class="tab-content files-tab">
    <div class="toolbar">
      <button class="btn btn-primary" @click="handleSelectDirectory" :disabled="isLoading">
        <span>📂</span> 选择文件夹
      </button>
      <button class="btn" @click="handleRefresh" :disabled="!currentPath || isLoading">
        <span>🔄</span> 刷新
      </button>
      <button class="btn" @click="handleGoUp" :disabled="!canGoUp || isLoading">
        <span>⬆️</span> 上级目录
      </button>
    </div>
    
    <div class="current-path" v-if="currentPath">
      <span class="path-label">当前路径:</span>
      <span class="path-value">{{ currentPath }}</span>
    </div>
    
    <div class="loading" v-if="isLoading">
      <div class="spinner"></div>
      <span>加载中...</span>
    </div>
    
    <div class="error-message" v-else-if="error">
      <span>❌</span> {{ error }}
      <button class="btn-small" @click="clearError">关闭</button>
    </div>
    
    <div class="file-list" v-else-if="files.length > 0">
      <div class="file-list-header">
        <span class="col-name">名称</span>
        <span class="col-size">大小</span>
        <span class="col-date">修改时间</span>
        <span class="col-type">类型</span>
      </div>
      <div 
        class="file-item" 
        v-for="file in files" 
        :key="file.path"
        :class="{ selected: selectedFile?.path === file.path }"
        @click="handleFileClick(file)"
        @dblclick="handleFileDoubleClick(file)"
      >
        <span class="col-name">
          <span class="file-icon">{{ file.isDirectory ? '📁' : getFileIcon(file.extension) }}</span>
          {{ file.name }}
        </span>
        <span class="col-size">{{ file.isDirectory ? '-' : formatFileSize(file.size) }}</span>
        <span class="col-date">{{ formatDate(file.modifiedTime) }}</span>
        <span class="col-type">{{ file.isDirectory ? '文件夹' : file.extension || '文件' }}</span>
      </div>
    </div>
    
    <div class="empty-state" v-else>
      <div class="empty-icon">📂</div>
      <p>请选择一个文件夹开始浏览</p>
    </div>
    
    <div class="file-preview" v-if="selectedFile && !selectedFile.isDirectory">
      <h3>文件预览</h3>
      <div class="preview-info">
        <p><strong>名称:</strong> {{ selectedFile.name }}</p>
        <p><strong>路径:</strong> {{ selectedFile.path }}</p>
        <p><strong>大小:</strong> {{ formatFileSize(selectedFile.size) }}</p>
        <p><strong>修改时间:</strong> {{ formatDate(selectedFile.modifiedTime) }}</p>
      </div>
      <button class="btn" @click="handleReadFile" :disabled="isLoading">
        读取内容
      </button>
    </div>
    
    <div class="file-content" v-if="fileContent">
      <h3>文件内容</h3>
      <pre>{{ fileContent }}</pre>
      <button class="btn-small" @click="fileContent = ''">关闭</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useFileSystem } from '../composables/useFileSystem'
import { useAppStore } from '../composables/useAppStore'
import type { FileInfo } from '../types'

const {
  currentPath,
  files,
  selectedFile,
  isLoading,
  error,
  selectDirectory,
  readDirectory,
  readFile,
  setSelectedFile,
  clearError,
  formatFileSize,
  formatDate
} = useFileSystem()

const { addRecentFile } = useAppStore()

const fileContent = ref('')

const canGoUp = computed(() => {
  if (!currentPath.value) return false
  const path = currentPath.value.replace(/[/\\]+$/, '')
  const lastSep = Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\'))
  return lastSep > 0
})

async function handleSelectDirectory() {
  await selectDirectory()
}

async function handleRefresh() {
  if (currentPath.value) {
    await readDirectory(currentPath.value)
  }
}

async function handleGoUp() {
  if (!currentPath.value) return
  const path = currentPath.value.replace(/[/\\]+$/, '')
  const lastSep = Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\'))
  if (lastSep > 0) {
    await readDirectory(path.substring(0, lastSep))
  }
}

function handleFileClick(file: FileInfo) {
  setSelectedFile(file)
}

async function handleFileDoubleClick(file: FileInfo) {
  if (file.isDirectory) {
    await readDirectory(file.path)
  } else {
    await handleReadFile()
  }
}

async function handleReadFile() {
  if (!selectedFile.value || selectedFile.value.isDirectory) return
  
  try {
    fileContent.value = await readFile(selectedFile.value.path)
    await addRecentFile(selectedFile.value.path)
  } catch (err) {
    console.error('Failed to read file:', err)
  }
}

function getFileIcon(extension: string): string {
  const icons: Record<string, string> = {
    '.txt': '📄',
    '.md': '📝',
    '.js': '📜',
    '.ts': '📜',
    '.vue': '💚',
    '.json': '📋',
    '.html': '🌐',
    '.css': '🎨',
    '.png': '🖼️',
    '.jpg': '🖼️',
    '.jpeg': '🖼️',
    '.gif': '🖼️',
    '.pdf': '📕',
    '.zip': '📦',
    '.mp3': '🎵',
    '.mp4': '🎬'
  }
  return icons[extension.toLowerCase()] || '📄'
}
</script>

<style scoped>
.files-tab {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.toolbar {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.current-path {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: var(--bg-secondary);
  border-radius: 6px;
  font-size: 13px;
}

.path-label {
  color: var(--text-secondary);
}

.path-value {
  font-family: monospace;
  word-break: break-all;
}

.file-list {
  border: 1px solid var(--border-color);
  border-radius: 8px;
  overflow: hidden;
}

.file-list-header {
  display: grid;
  grid-template-columns: 1fr 100px 150px 100px;
  padding: 10px 16px;
  background: var(--bg-secondary);
  font-weight: 600;
  font-size: 13px;
}

.file-item {
  display: grid;
  grid-template-columns: 1fr 100px 150px 100px;
  padding: 10px 16px;
  border-top: 1px solid var(--border-color);
  cursor: pointer;
  transition: background 0.15s;
}

.file-item:hover {
  background: var(--bg-hover);
}

.file-item.selected {
  background: var(--primary-light);
}

.file-icon {
  margin-right: 8px;
}

.col-name {
  display: flex;
  align-items: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.col-size, .col-date, .col-type {
  font-size: 13px;
  color: var(--text-secondary);
}

.file-preview {
  padding: 16px;
  background: var(--bg-secondary);
  border-radius: 8px;
}

.preview-info {
  margin: 12px 0;
}

.preview-info p {
  margin: 4px 0;
  font-size: 13px;
}

.file-content {
  padding: 16px;
  background: var(--bg-secondary);
  border-radius: 8px;
}

.file-content pre {
  margin: 12px 0;
  padding: 12px;
  background: var(--bg-primary);
  border-radius: 6px;
  overflow-x: auto;
  font-size: 12px;
  max-height: 300px;
}
</style>
