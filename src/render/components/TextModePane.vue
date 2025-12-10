<script setup lang="ts">
import { ref } from 'vue'
import AudioPlayer from './AudioPlayer.vue'
import TextComposer from './TextComposer.vue'

const textValue = ref('')
</script>

<template>
  <div class="text-pane">
    <div class="text-pane__composer">
      <TextComposer v-model="textValue" />
    </div>
    <div class="text-pane__footer">
      <AudioPlayer />
    </div>
  </div>
</template>

<style scoped>
.text-pane {
  display: flex;
  flex-direction: column;
  height: 100%;
  gap: 1rem;
}

.text-pane__composer {
  flex: 1;
  min-height: 0;
}

.text-pane__footer {
  flex-shrink: 0;
}
</style>
