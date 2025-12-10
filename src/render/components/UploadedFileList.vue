<script setup lang="ts">
import type { UploadUserFile } from 'element-plus'
import { computed, toRef } from 'vue'

const props = defineProps<{
  files: UploadUserFile[]
}>()

const files = toRef(props, 'files')

const totalCount = computed(() => files.value.length)

function formatSize(size?: number) {
  if (!size && size !== 0) {
    return '-'
  }
  if (size < 1024) {
    return `${size} B`
  }
  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`
  }
  return `${(size / 1024 / 1024).toFixed(1)} MB`
}

function getExt(name?: string) {
  if (!name) {
    return '-'
  }
  const parts = name.split('.')
  return parts.length > 1 ? parts.pop()?.toUpperCase() : 'TXT'
}
</script>

<template>
  <el-card class="file-list" shadow="never">
    <template #header>
      <div class="file-list__header">
        <span>上传队列</span>
        <el-tag size="small" type="success">
          共 {{ totalCount }} 个文件
        </el-tag>
      </div>
    </template>

    <div v-if="files.length" class="file-table-wrapper">
      <el-table
        :data="files"
        border
        table-layout="fixed"
        size="small"
        :max-height="320"
        header-cell-class-name="file-table__header"
      >
        <el-table-column label="类型" width="80">
          <template #default="{ row }">
            <el-tag round size="small">
              {{ getExt(row.name) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="文件名" show-overflow-tooltip />
        <el-table-column label="大小" width="100">
          <template #default="{ row }">
            {{ formatSize(row.size) }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag size="small" effect="plain">
              {{ row.status ?? '待处理' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-empty v-else description="暂未上传文件" />
  </el-card>
</template>

<style scoped>
.file-list {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.file-list :deep(.el-card__body) {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.file-list__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.file-table-wrapper {
  flex: 1;
}

.file-table__header {
  background-color: var(--el-color-info-light-9);
}

.file-table-wrapper :deep(.el-scrollbar__wrap) {
  margin-bottom: 0 !important;
}
</style>
