<script setup lang="ts">
import type { UploadUserFile } from 'element-plus'
import { ref } from 'vue'
import BatchUpload from './BatchUpload.vue'
import UploadedFileList from './UploadedFileList.vue'

const fileList = ref<UploadUserFile[]>([])
</script>

<template>
  <section class="batch-pane">
    <BatchUpload v-model:file-list="fileList" class="batch-pane__upload" />
    <UploadedFileList :files="fileList" class="batch-pane__list" />
  </section>
</template>

<style scoped>
.batch-pane {
  height: 100%;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 1rem;
}

.batch-pane__upload,
.batch-pane__list {
  min-width: 0;
}
</style>
