<template>
  <div class="tab-content windows-tab">
    <h2>窗口管理</h2>
    
    <div class="window-actions">
      <h3>创建窗口</h3>
      <div class="action-buttons">
        <button class="btn btn-primary" @click="handleCreateSettingsWindow">
          打开设置窗口
        </button>
        <button class="btn" @click="handleCreateChildWindow">
          创建子窗口
        </button>
      </div>
    </div>
    
    <div class="window-list">
      <h3>当前窗口列表</h3>
      <button class="btn-small" @click="refreshWindowNames">
        刷新列表
      </button>
    </div>
    
    <div class="window-items" v-if="windowNames.length > 0">
      <div class="window-item" v-for="name in windowNames" :key="name">
        <div class="window-info">
          <span class="window-icon">🪟</span>
          <span class="window-name">{{ name }}</span>
          <span class="window-badge" v-if="name === 'main'">主窗口</span>
        </div>
        <div class="window-controls">
          <button class="btn-small" @click="handleMinimize(name)" title="最小化">
            ─
          </button>
          <button class="btn-small" @click="handleMaximize(name)" title="最大化/还原">
            □
          </button>
          <button 
            class="btn-small btn-danger" 
            @click="handleClose(name)" 
            title="关闭"
            :disabled="name === 'main'"
          >
            ×
          </button>
        </div>
      </div>
    </div>
    
    <div class="empty-state" v-else>
      <p>没有找到窗口</p>
    </div>
    
    <div class="window-bounds" v-if="selectedWindowBounds">
      <h3>主窗口信息</h3>
      <div class="bounds-info">
        <p><strong>位置:</strong> X: {{ selectedWindowBounds.x }}, Y: {{ selectedWindowBounds.y }}</p>
        <p><strong>大小:</strong> {{ selectedWindowBounds.width }} × {{ selectedWindowBounds.height }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useWindow } from '../composables/useWindow'

const {
  windowNames,
  createWindow,
  minimizeWindow,
  maximizeWindow,
  closeWindow,
  getWindowBounds,
  refreshWindowNames,
  openSettingsWindow
} = useWindow()

const selectedWindowBounds = ref<{ x: number; y: number; width: number; height: number } | null>(null)

onMounted(async () => {
  await refreshWindowNames()
  const bounds = await getWindowBounds('main')
  selectedWindowBounds.value = bounds
})

async function handleCreateSettingsWindow() {
  await openSettingsWindow()
}

async function handleCreateChildWindow() {
  const name = `child-${Date.now()}`
  await createWindow(name, {
    width: 800,
    height: 600,
    title: `子窗口 - ${name}`
  })
}

async function handleMinimize(name: string) {
  await minimizeWindow(name)
}

async function handleMaximize(name: string) {
  await maximizeWindow(name)
  if (name === 'main') {
    const bounds = await getWindowBounds('main')
    selectedWindowBounds.value = bounds
  }
}

async function handleClose(name: string) {
  if (name === 'main') {
    alert('不能关闭主窗口')
    return
  }
  await closeWindow(name)
}
</script>

<style scoped>
.windows-tab {
  max-width: 600px;
}

.window-actions {
  margin-bottom: 24px;
  padding: 20px;
  background: var(--bg-secondary);
  border-radius: 8px;
}

.window-actions h3 {
  margin-bottom: 12px;
}

.action-buttons {
  display: flex;
  gap: 12px;
}

.window-list {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.window-items {
  border: 1px solid var(--border-color);
  border-radius: 8px;
  overflow: hidden;
}

.window-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-color);
}

.window-item:last-child {
  border-bottom: none;
}

.window-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.window-icon {
  font-size: 18px;
}

.window-name {
  font-weight: 500;
}

.window-badge {
  padding: 2px 8px;
  background: var(--primary);
  color: white;
  border-radius: 4px;
  font-size: 11px;
}

.window-controls {
  display: flex;
  gap: 4px;
}

.window-bounds {
  margin-top: 24px;
  padding: 20px;
  background: var(--bg-secondary);
  border-radius: 8px;
}

.bounds-info p {
  margin: 8px 0;
  font-size: 13px;
}
</style>
