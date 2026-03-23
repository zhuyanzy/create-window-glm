<template>
  <div class="tab-content settings-tab">
    <h2>应用设置</h2>
    
    <div class="settings-group">
      <h3>外观</h3>
      
      <div class="setting-item">
        <label class="setting-label">主题</label>
        <div class="setting-options">
          <button 
            class="option-btn" 
            :class="{ active: settings.theme === 'light' }"
            @click="handleThemeChange('light')"
          >
            ☀️ 浅色
          </button>
          <button 
            class="option-btn" 
            :class="{ active: settings.theme === 'dark' }"
            @click="handleThemeChange('dark')"
          >
            🌙 深色
          </button>
          <button 
            class="option-btn" 
            :class="{ active: settings.theme === 'system' }"
            @click="handleThemeChange('system')"
          >
            💻 跟随系统
          </button>
        </div>
      </div>
      
      <div class="setting-item">
        <label class="setting-label">语言</label>
        <select v-model="language" @change="handleLanguageChange" class="select-input">
          <option value="zh-CN">简体中文</option>
          <option value="en-US">English</option>
          <option value="ja-JP">日本語</option>
        </select>
      </div>
    </div>
    
    <div class="settings-group">
      <h3>系统</h3>
      
      <div class="setting-item">
        <label class="setting-label">开机自启动</label>
        <label class="toggle">
          <input type="checkbox" v-model="autoStart" @change="handleAutoStartChange">
          <span class="toggle-slider"></span>
        </label>
      </div>
    </div>
    
    <div class="settings-group">
      <h3>数据管理</h3>
      
      <div class="setting-item">
        <label class="setting-label">最近文件</label>
        <div class="recent-files-count">
          共 {{ userData.recentFiles.length }} 个文件
        </div>
        <button class="btn btn-danger" @click="handleClearRecentFiles" :disabled="userData.recentFiles.length === 0">
          清除最近文件
        </button>
      </div>
      
      <div class="setting-item">
        <label class="setting-label">存储位置</label>
        <div class="store-path">{{ storePath }}</div>
      </div>
      
      <div class="setting-item danger-zone">
        <label class="setting-label">重置应用</label>
        <p class="setting-description">清除所有设置和用户数据，恢复默认状态</p>
        <button class="btn btn-danger" @click="handleClearStore">
          重置所有数据
        </button>
      </div>
    </div>
    
    <div class="settings-actions">
      <button class="btn btn-primary" @click="handleSaveSettings">
        保存设置
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAppStore } from '../composables/useAppStore'

const { 
  settings, 
  userData, 
  updateSettings, 
  clearStore, 
  clearRecentFiles,
  setTheme,
  applyTheme 
} = useAppStore()

const language = ref(settings.value.language)
const autoStart = ref(settings.value.autoStart)
const storePath = ref('')

onMounted(async () => {
  try {
    storePath.value = await window.electronAPI.app.getPath('userData')
  } catch (err) {
    console.error('Failed to get store path:', err)
  }
})

function handleThemeChange(theme: 'light' | 'dark' | 'system') {
  setTheme(theme)
}

async function handleLanguageChange() {
  await updateSettings({ language: language.value })
}

async function handleAutoStartChange() {
  await updateSettings({ autoStart: autoStart.value })
}

async function handleClearRecentFiles() {
  if (confirm('确定要清除所有最近文件记录吗？')) {
    await clearRecentFiles()
  }
}

async function handleClearStore() {
  if (confirm('确定要重置所有数据吗？此操作不可恢复！')) {
    await clearStore()
    language.value = 'zh-CN'
    autoStart.value = false
  }
}

async function handleSaveSettings() {
  await updateSettings({
    language: language.value,
    autoStart: autoStart.value
  })
  alert('设置已保存')
}
</script>

<style scoped>
.settings-tab {
  max-width: 600px;
}

.settings-group {
  margin-bottom: 24px;
  padding: 20px;
  background: var(--bg-secondary);
  border-radius: 8px;
}

.settings-group h3 {
  margin-bottom: 16px;
  font-size: 16px;
  color: var(--text-primary);
}

.setting-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 0;
  border-bottom: 1px solid var(--border-color);
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-label {
  min-width: 120px;
  font-weight: 500;
}

.setting-description {
  flex: 1;
  font-size: 13px;
  color: var(--text-secondary);
}

.setting-options {
  display: flex;
  gap: 8px;
}

.option-btn {
  padding: 8px 16px;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background: var(--bg-primary);
  cursor: pointer;
  transition: all 0.15s;
}

.option-btn:hover {
  border-color: var(--primary);
}

.option-btn.active {
  background: var(--primary);
  border-color: var(--primary);
  color: white;
}

.select-input {
  padding: 8px 12px;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background: var(--bg-primary);
  color: var(--text-primary);
  min-width: 150px;
}

.toggle {
  position: relative;
  display: inline-block;
  width: 50px;
  height: 26px;
}

.toggle input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: var(--border-color);
  transition: 0.3s;
  border-radius: 26px;
}

.toggle-slider:before {
  position: absolute;
  content: "";
  height: 20px;
  width: 20px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.3s;
  border-radius: 50%;
}

.toggle input:checked + .toggle-slider {
  background-color: var(--primary);
}

.toggle input:checked + .toggle-slider:before {
  transform: translateX(24px);
}

.recent-files-count {
  color: var(--text-secondary);
  font-size: 13px;
}

.store-path {
  font-family: monospace;
  font-size: 12px;
  color: var(--text-secondary);
  word-break: break-all;
}

.danger-zone {
  flex-wrap: wrap;
}

.settings-actions {
  margin-top: 24px;
}
</style>
