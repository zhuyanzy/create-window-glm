<template>
  <div class="app" :class="{ 'dark': isDark }">
    <div class="title-bar">
      <div class="title-bar-drag">
        <span class="app-title">Electron Vue3 App</span>
      </div>
      <div class="title-bar-controls">
        <button class="title-btn" @click="handleMinimize">─</button>
        <button class="title-btn" @click="handleMaximize">□</button>
        <button class="title-btn close" @click="handleClose">×</button>
      </div>
    </div>
    
    <div class="main-container">
      <aside class="sidebar">
        <nav class="nav-menu">
          <button 
            class="nav-item" 
            :class="{ active: activeTab === 'files' }"
            @click="activeTab = 'files'"
          >
            <span class="nav-icon">📁</span>
            <span>文件浏览</span>
          </button>
          <button 
            class="nav-item" 
            :class="{ active: activeTab === 'settings' }"
            @click="activeTab = 'settings'"
          >
            <span class="nav-icon">⚙️</span>
            <span>设置</span>
          </button>
          <button 
            class="nav-item" 
            :class="{ active: activeTab === 'windows' }"
            @click="activeTab = 'windows'"
          >
            <span class="nav-icon">🪟</span>
            <span>窗口管理</span>
          </button>
          <button 
            class="nav-item" 
            :class="{ active: activeTab === 'about' }"
            @click="activeTab = 'about'"
          >
            <span class="nav-icon">ℹ️</span>
            <span>关于</span>
          </button>
        </nav>
        
        <div class="recent-files" v-if="recentFiles.length > 0">
          <h3>最近文件</h3>
          <ul>
            <li v-for="file in recentFiles.slice(0, 5)" :key="file" @click="openRecentFile(file)">
              {{ getFileName(file) }}
            </li>
          </ul>
        </div>
      </aside>
      
      <main class="content">
        <FilesTab v-if="activeTab === 'files'" />
        <SettingsTab v-else-if="activeTab === 'settings'" />
        <WindowsTab v-else-if="activeTab === 'windows'" />
        <AboutTab v-else-if="activeTab === 'about'" />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAppStore } from './composables/useAppStore'
import { useWindow } from './composables/useWindow'
import FilesTab from './components/FilesTab.vue'
import SettingsTab from './components/SettingsTab.vue'
import WindowsTab from './components/WindowsTab.vue'
import AboutTab from './components/AboutTab.vue'

const activeTab = ref('files')

const { 
  settings, 
  userData, 
  initialize, 
  applyTheme,
  addRecentFile 
} = useAppStore()

const { minimizeWindow, maximizeWindow, closeWindow } = useWindow()

const isDark = computed(() => {
  if (settings.value.theme === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  }
  return settings.value.theme === 'dark'
})

const recentFiles = computed(() => userData.value.recentFiles)

onMounted(async () => {
  await initialize()
  applyTheme(settings.value.theme)
})

function handleMinimize() {
  minimizeWindow('main')
}

function handleMaximize() {
  maximizeWindow('main')
}

function handleClose() {
  closeWindow('main')
}

function getFileName(path: string): string {
  return path.split(/[/\\]/).pop() || path
}

async function openRecentFile(filePath: string) {
  const lastSep = filePath.lastIndexOf(/[/\\]/.test(filePath) ? (filePath.includes('\\') ? '\\' : '/') : '/')
  const dirPath = filePath.substring(0, lastSep || 0)
  if (dirPath) {
    activeTab.value = 'files'
  }
}
</script>
