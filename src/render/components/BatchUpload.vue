<script setup lang="ts">
import type { UploadFile, UploadUserFile } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { computed } from 'vue'

const fileList = defineModel<UploadUserFile[]>('fileList', {
  default: [],
})
const maxFiles = 50

function updateList(files?: UploadUserFile[]) {
  fileList.value = files ?? []
}

function handleChange(
  _uploadFile: UploadFile,
  uploadFiles: UploadUserFile[],
) {
  updateList(uploadFiles)
}

function handleRemove(
  _uploadFile: UploadFile,
  uploadFiles: UploadUserFile[],
) {
  updateList(uploadFiles)
}

function handleExceed() {
  ElMessage.warning(`最多上传 ${maxFiles} 个文件`)
}

function clearAll() {
  fileList.value = []
}

const totalSize = computed(() =>
  fileList.value.reduce((acc, file) => acc + (file.size ?? 0), 0),
)

function formatSize(value: number) {
  if (!value) {
    return '0 B'
  }
  if (value < 1024) {
    return `${value} B`
  }
  if (value < 1024 * 1024) {
    return `${(value / 1024).toFixed(1)} KB`
  }
  return `${(value / 1024 / 1024).toFixed(1)} MB`
}

const uploadTips = [
  '文件需 UTF-8 编码，单个文件不超过 2MB',
  '首行自动识别为标题，可包含标点符号',
  '支持拖拽多个文件或使用快捷键粘贴',
]
</script>

<template>
  <el-card class="batch-upload" shadow="never">
    <template #header>
      <div class="upload-header">
        <div>
          <p class="upload-title">
            批量上传
          </p>
          <el-text type="info" size="small">
            支持 txt / csv / json 等纯文本格式
          </el-text>
        </div>
        <div class="upload-actions">
          <el-button
            size="small"
            text
            :disabled="!fileList.length"
            @click="clearAll"
          >
            清空列表
          </el-button>
        </div>
      </div>
    </template>

    <div class="upload-body">
      <el-upload
        drag
        action="#"
        :auto-upload="false"
        accept=".txt,.csv,.json"
        multiple
        :limit="maxFiles"
        :file-list="fileList"
        :on-change="handleChange"
        :on-remove="handleRemove"
        :on-exceed="handleExceed"
        :show-file-list="false"
      >
        <div class="upload-dragger">
          <el-icon class="el-icon--upload">
            <UploadFilled />
          </el-icon>
          <div class="el-upload__text">
            拖拽文件至此，或 <em>点击上传</em>
          </div>
          <p class="upload-subtitle">
            最大 {{ maxFiles }} 个文件，单个不超过 2MB
          </p>
        </div>
      </el-upload>

      <div class="upload-summary">
        <div class="summary-item">
          <span>已选择</span>
          <strong>{{ fileList.length }} 个文件</strong>
        </div>
        <el-divider direction="vertical" />
        <div class="summary-item">
          <span>总体积</span>
          <strong>{{ formatSize(totalSize) }}</strong>
        </div>
      </div>

      <ul class="upload-tips">
        <li v-for="tip in uploadTips" :key="tip">
          {{ tip }}
        </li>
      </ul>
    </div>
  </el-card>
</template>

<style scoped>
.batch-upload {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.batch-upload :deep(.el-card__body) {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.upload-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.upload-title {
  margin: 0 0 0.25rem;
  font-weight: 600;
  font-size: 1rem;
}

.upload-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.upload-dragger {
  padding: 2rem 1.5rem;
  border: 1px dashed var(--el-color-primary);
  border-radius: 0.75rem;
  background-color: var(--el-color-primary-light-9);
  text-align: center;
}

.upload-subtitle {
  margin: 0.5rem 0 0;
  color: var(--el-text-color-regular);
  font-size: 0.9rem;
}

.upload-summary {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 0.75rem;
  border-radius: 0.75rem;
  background-color: var(--el-fill-color);
}

.summary-item {
  display: flex;
  flex-direction: column;
  font-size: 0.85rem;
  color: var(--el-text-color-regular);
}

.summary-item strong {
  font-size: 1.1rem;
  color: var(--el-text-color-primary);
}

.upload-summary :deep(.el-divider) {
  height: 36px;
}

.upload-tips {
  margin: 0;
  padding-left: 1rem;
  color: var(--el-text-color-secondary);
  font-size: 0.85rem;
  line-height: 1.6;
}

@media (max-width: 768px) {
  .upload-summary {
    flex-direction: column;
  }
}
</style>
