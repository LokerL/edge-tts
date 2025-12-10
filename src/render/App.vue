<script setup lang="ts">
import { Collection, List, Setting } from '@element-plus/icons-vue'
import { computed, ref } from 'vue'
import BatchModePane from './components/BatchModePane.vue'
import TextModePane from './components/TextModePane.vue'
import TtsControlForm from './components/TtsControlForm.vue'

const activeTab = ref<'text' | 'batch'>('text')
const currentPane = computed(() =>
  activeTab.value === 'text' ? TextModePane : BatchModePane,
)

const menuItems = [
  { label: '文本模式', value: 'text', icon: List },
  { label: '批量模式', value: 'batch', icon: Collection },
  { label: '设置', value: 'settings', icon: Setting, disabled: true },
]

function handleMenuSelect(key: string) {
  if (key === 'settings') {
    return
  }
  activeTab.value = key as 'text' | 'batch'
}
</script>

<template>
  <el-config-provider>
    <div class="app-shell">
      <div class="app-body">
        <aside class="side-panel">
          <div class="side-panel__title">
            工作台
          </div>
          <el-menu
            class="side-menu"
            :default-active="activeTab"
            :ellipsis="false"
            @select="handleMenuSelect"
          >
            <el-menu-item
              v-for="item in menuItems"
              :key="item.value"
              :index="item.value"
              :disabled="item.disabled"
            >
              <el-icon>
                <component :is="item.icon" />
              </el-icon>
              <span>{{ item.label }}</span>
            </el-menu-item>
          </el-menu>
        </aside>

        <main class="main-panel">
          <section class="content-header">
            <el-tabs v-model="activeTab" stretch class="content-tabs">
              <el-tab-pane label="文本模式" name="text" />
              <el-tab-pane label="批量模式" name="batch" />
            </el-tabs>
          </section>
          <section class="workspace">
            <component :is="currentPane" />
          </section>
        </main>

        <aside class="control-panel">
          <TtsControlForm />
        </aside>
      </div>
    </div>
  </el-config-provider>
</template>

<style scoped>
:global(html, body, #app) {
  height: 100%;
  margin: 0;
  overflow: hidden;
  background-color: var(--el-bg-color);
  font-family: 'Segoe UI', 'PingFang SC', sans-serif;
}

.app-shell {
  display: flex;
  flex-direction: column;
  height: 100vh;
  min-height: 0;
  padding: 1.5rem;
  box-sizing: border-box;
  background: linear-gradient(135deg, #f4f7ff, #ffffff);
}

.app-body {
  flex: 1;
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr) 360px;
  gap: 1rem;
  height: 100%;
  min-height: 0;
}

.side-panel {
  display: flex;
  flex-direction: column;
  background-color: #fff;
  border-radius: 1rem;
  border: 1px solid var(--el-border-color-light);
  padding: 1rem;
  gap: 1rem;
}

.side-panel__title {
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.side-menu {
  border-right: none;
  flex: 1;
  overflow: hidden;
}

.side-panel__footer {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.75rem 0.75rem 0.5rem;
  border-radius: 0.75rem;
  background-color: var(--el-color-info-light-9);
}

.main-panel {
  display: flex;
  flex-direction: column;
  background-color: rgba(255, 255, 255, 0.85);
  border-radius: 1rem;
  border: 1px solid var(--el-border-color-light);
  padding: 1.25rem;
  min-width: 0;
}

.content-header {
  display: none;
  flex-direction: column;
  gap: 0.75rem;
}

.content-header h2 {
  margin: 0;
  font-size: 1.25rem;
  color: var(--el-text-color-primary);
}

.content-tabs :deep(.el-tabs__header) {
  margin: 0;
}

.content-tabs :deep(.el-tabs__item) {
  padding: 0.75rem 1rem;
}

.tab-desc {
  margin: 0.5rem 0 0;
  color: var(--el-text-color-regular);
  font-size: 0.85rem;
}

.workspace {
  flex: 1;
  margin-top: 0.5rem;
  overflow: hidden;
}

.workspace > * {
  height: 100%;
}

.control-panel {
  background-color: #fff;
  border-radius: 1rem;
  border: 1px solid var(--el-border-color-light);
  padding: 0.5rem;
  min-width: 0;
  display: flex;
}

@media (max-width: 1400px) {
  .app-shell {
    padding: 0.5rem;
  }
  .content-header {
    display: none;
  }
}

@media (max-width: 1280px) {
  .app-shell {
    padding: 0.5rem;
  }

  .app-body {
    grid-template-columns: minmax(0, 1fr) 320px;
    grid-template-rows: auto;
  }

  .side-panel {
    display: none;
  }

  .content-header {
    display: flex;
  }

  .control-panel {
    grid-column: auto;
    min-height: auto;
  }
}

@media (max-width: 960px) {
  .app-shell {
    padding: 0.5rem;
  }

  .control-panel {
    grid-column: auto;
    min-height: auto;
  }
}
</style>
