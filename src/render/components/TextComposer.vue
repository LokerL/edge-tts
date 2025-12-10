<script setup lang="ts">
const textValue = defineModel<string>({ default: '' })
</script>

<template>
  <el-card class="text-composer" shadow="never">
    <el-input
      v-model="textValue"
      type="textarea"
      class="composer-input"
      placeholder="请输入要合成的文本内容……"
      show-word-limit
      clearable
      resize="none"
    />
  </el-card>
</template>

<style scoped>
.text-composer {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.text-composer :deep(.el-card__body) {
  display: flex;
  flex-direction: column;
  padding: 0;
  gap: 1rem;
  height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.card-title {
  margin: 0 0 0.25rem;
  font-weight: 600;
  font-size: 1rem;
  color: var(--el-text-color-primary);
}

.card-meta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.composer-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.composer-input :deep(textarea) {
  font-size: 1rem;
  line-height: 1.6;
  padding: 1rem;
}

.el-textarea {
  height: 100%;
}

.el-textarea :deep(.el-textarea__inner) {
  height: 100% !important;
}

.composer-meta {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.composer-meta :deep(.el-progress) {
  flex: 1;
}

.composer-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
  }

  .composer-meta {
    flex-direction: column;
    align-items: flex-start;
  }

  .composer-actions {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
