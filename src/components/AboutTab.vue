<template>
  <div class="tab-content about-tab">
    <div class="about-header">
      <div class="app-logo">⚡</div>
      <h1>Electron Vue3 App</h1>
      <p class="version">版本 {{ appVersion }}</p>
    </div>
    
    <div class="about-section">
      <h2>技术栈</h2>
      <div class="tech-stack">
        <div class="tech-item">
          <span class="tech-icon">⚡</span>
          <span class="tech-name">Electron</span>
          <span class="tech-desc">跨平台桌面应用框架</span>
        </div>
        <div class="tech-item">
          <span class="tech-icon">💚</span>
          <span class="tech-name">Vue 3</span>
          <span class="tech-desc">渐进式 JavaScript 框架</span>
        </div>
        <div class="tech-item">
          <span class="tech-icon">📘</span>
          <span class="tech-name">TypeScript</span>
          <span class="tech-desc">JavaScript 的超集</span>
        </div>
        <div class="tech-item">
          <span class="tech-icon">🚀</span>
          <span class="tech-name">Vite</span>
          <span class="tech-desc">下一代前端构建工具</span>
        </div>
      </div>
    </div>
    
    <div class="about-section">
      <h2>核心功能</h2>
      <ul class="feature-list">
        <li>
          <strong>窗口管理</strong>
          <p>支持多窗口创建、最小化、最大化、关闭等操作</p>
        </li>
        <li>
          <strong>本地存储</strong>
          <p>使用 electron-store 持久化应用配置和用户数据</p>
        </li>
        <li>
          <strong>文件系统</strong>
          <p>浏览目录、读取文件、写入文件等操作</p>
        </li>
        <li>
          <strong>安全架构</strong>
          <p>Context Isolation + Preload Script 安全最佳实践</p>
        </li>
      </ul>
    </div>
    
    <div class="about-section">
      <h2>系统信息</h2>
      <div class="system-info">
        <div class="info-item">
          <span class="info-label">用户数据目录</span>
          <span class="info-value">{{ userDataPath }}</span>
        </div>
        <div class="info-item">
          <span class="info-label">桌面路径</span>
          <span class="info-value">{{ desktopPath }}</span>
        </div>
        <div class="info-item">
          <span class="info-label">文档路径</span>
          <span class="info-value">{{ documentsPath }}</span>
        </div>
      </div>
    </div>
    
    <div class="about-footer">
      <p>使用 Electron + Vue 3 + TypeScript + Vite 构建</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const appVersion = ref('1.0.0')
const userDataPath = ref('')
const desktopPath = ref('')
const documentsPath = ref('')

onMounted(async () => {
  try {
    appVersion.value = await window.electronAPI.app.getVersion()
    userDataPath.value = await window.electronAPI.app.getPath('userData')
    desktopPath.value = await window.electronAPI.app.getPath('desktop')
    documentsPath.value = await window.electronAPI.app.getPath('documents')
  } catch (err) {
    console.error('Failed to get app info:', err)
  }
})
</script>

<style scoped>
.about-tab {
  max-width: 700px;
}

.about-header {
  text-align: center;
  padding: 40px 20px;
  background: linear-gradient(135deg, var(--primary) 0%, #6366f1 100%);
  border-radius: 12px;
  color: white;
  margin-bottom: 24px;
}

.app-logo {
  font-size: 64px;
  margin-bottom: 16px;
}

.about-header h1 {
  font-size: 28px;
  margin-bottom: 8px;
}

.version {
  opacity: 0.8;
}

.about-section {
  margin-bottom: 24px;
  padding: 20px;
  background: var(--bg-secondary);
  border-radius: 8px;
}

.about-section h2 {
  margin-bottom: 16px;
  font-size: 18px;
}

.tech-stack {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
}

.tech-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px;
  background: var(--bg-primary);
  border-radius: 8px;
  text-align: center;
}

.tech-icon {
  font-size: 32px;
  margin-bottom: 8px;
}

.tech-name {
  font-weight: 600;
  margin-bottom: 4px;
}

.tech-desc {
  font-size: 12px;
  color: var(--text-secondary);
}

.feature-list {
  list-style: none;
  padding: 0;
}

.feature-list li {
  padding: 12px 0;
  border-bottom: 1px solid var(--border-color);
}

.feature-list li:last-child {
  border-bottom: none;
}

.feature-list p {
  margin: 4px 0 0;
  font-size: 13px;
  color: var(--text-secondary);
}

.system-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-label {
  font-size: 12px;
  color: var(--text-secondary);
}

.info-value {
  font-family: monospace;
  font-size: 13px;
  word-break: break-all;
}

.about-footer {
  text-align: center;
  padding: 20px;
  color: var(--text-secondary);
  font-size: 13px;
}
</style>
