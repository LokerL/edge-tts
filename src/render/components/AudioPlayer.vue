<script setup lang="ts">
import {
  Download,
  Refresh,
  VideoPause,
  VideoPlay,
} from '@element-plus/icons-vue'
import { ref } from 'vue'

const isLoop = ref(false)
const isPlaying = ref(false)
const progress = ref(0)
const currentTimeLabel = ref('0:00')
const durationLabel = ref('0:00')
const audioRef = ref<HTMLAudioElement>()

function formatTime(seconds: number) {
  if (!seconds) {
    return '0:00'
  }
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

async function togglePlay() {
  if (!audioRef.value) {
    return
  }
  if (audioRef.value.paused) {
    await audioRef.value.play()
    isPlaying.value = true
    return
  }
  audioRef.value.pause()
  isPlaying.value = false
}

function handleLoaded() {
  if (!audioRef.value) {
    return
  }
  durationLabel.value = formatTime(audioRef.value.duration)
}

function handleTimeUpdate() {
  const audio = audioRef.value
  if (!audio || !audio.duration) {
    progress.value = 0
    return
  }
  progress.value = (audio.currentTime / audio.duration) * 100
  currentTimeLabel.value = formatTime(audio.currentTime)
}

function handleSeek(value: number) {
  progress.value = value
  const audio = audioRef.value
  if (!audio || !audio.duration) {
    return
  }
  audio.currentTime = (value / 100) * audio.duration
}

function handleEnded() {
  isPlaying.value = false
  progress.value = 0
  currentTimeLabel.value = '0:00'
}
</script>

<template>
  <el-card class="audio-player" shadow="never">
    <div class="player-body">
      <div class="player-progress">
        <span>{{ currentTimeLabel }}</span>
        <el-slider
          :model-value="progress"
          :show-tooltip="false"
          @input="handleSeek"
        />
        <span>{{ durationLabel }}</span>
      </div>

      <div class="player-controls">
        <el-button
          circle
          size="large"
          :icon="isPlaying ? VideoPause : VideoPlay"
          @click="togglePlay"
        />
        <el-button circle size="large" :icon="Download" />
        <el-button circle size="large" :icon="Refresh" />
      </div>
    </div>

    <audio
      ref="audioRef"
      hidden
      :loop="isLoop"
      @loadedmetadata="handleLoaded"
      @timeupdate="handleTimeUpdate"
      @ended="handleEnded"
    >
      <source src="" type="audio/mpeg">
      您的浏览器暂不支持 audio 元素。
    </audio>
  </el-card>
</template>

<style scoped>
.audio-player {
  width: 100%;
}

.player-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
}

.player-title {
  margin: 0;
  font-weight: 600;
}

.player-subtitle {
  display: block;
}

.player-body {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.player-progress {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.9rem;
}

.player-progress :deep(.el-slider) {
  flex: 1;
}

.player-controls {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
</style>
