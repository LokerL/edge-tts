<script setup lang="ts">
import { computed, reactive } from 'vue'

interface VoiceOption {
  label: string
  value: string
}

interface LanguageOption {
  label: string
  value: string
  voices: VoiceOption[]
}

const languageOptions: LanguageOption[] = [
  {
    label: '中文 (简体)',
    value: 'zh-CN',
    voices: [
      { label: 'Xiaoxiao - 女声', value: 'zh-CN-XiaoxiaoNeural' },
      { label: 'Yunxi - 男声', value: 'zh-CN-YunxiNeural' },
    ],
  },
  {
    label: 'English (US)',
    value: 'en-US',
    voices: [
      { label: 'Jenny - Female', value: 'en-US-JennyNeural' },
      { label: 'Guy - Male', value: 'en-US-GuyNeural' },
    ],
  },
]

const sliderConfig = {
  rate: { min: 0.5, max: 2, step: 0.05, precision: 2 },
  volume: { min: 0, max: 100, step: 0.5, precision: 1 },
  pitch: { min: 0.5, max: 1.5, step: 0.05, precision: 2 },
} as const

const sliderTooltip = {
  rate: (value: number) => value.toFixed(sliderConfig.rate.precision),
  volume: (value: number) => value.toFixed(sliderConfig.volume.precision),
  pitch: (value: number) => value.toFixed(sliderConfig.pitch.precision),
}

const form = reactive({
  language: languageOptions[0].value,
  voice: languageOptions[0].voices[0].value,
  rate: 1,
  volume: 60,
  pitch: 1,
})

const voiceOptions = computed(() => {
  return (
    languageOptions.find(lang => lang.value === form.language)?.voices ?? []
  )
})

function handleLanguageChange() {
  if (!voiceOptions.value.find(voice => voice.value === form.voice)) {
    form.voice = voiceOptions.value[0]?.value ?? ''
  }
}
</script>

<template>
  <el-card class="tts-form" shadow="never">
    <template #header>
      <div class="form-header">
        <div>
          <p class="form-title">
            合成控制
          </p>
        </div>
      </div>
    </template>

    <el-form :model="form" label-position="top" class="form-body">
      <div class="form-section">
        <el-form-item label="语言 (Language)">
          <el-select v-model="form.language" @change="handleLanguageChange">
            <el-option
              v-for="lang in languageOptions"
              :key="lang.value"
              :label="lang.label"
              :value="lang.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="语音 (Voice)">
          <el-select v-model="form.voice">
            <el-option
              v-for="voice in voiceOptions"
              :key="voice.value"
              :label="voice.label"
              :value="voice.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="语速 (Rate)">
          <div class="slider-row">
            <el-slider
              v-model="form.rate"
              :min="sliderConfig.rate.min"
              :max="sliderConfig.rate.max"
              :step="sliderConfig.rate.step"
              :format-tooltip="sliderTooltip.rate"
            />
          </div>
        </el-form-item>

        <el-form-item label="音量 (Volume)">
          <div class="slider-row">
            <el-slider
              v-model="form.volume"
              :min="sliderConfig.volume.min"
              :max="sliderConfig.volume.max"
              :step="sliderConfig.volume.step"
              :format-tooltip="sliderTooltip.volume"
            />
          </div>
        </el-form-item>

        <el-form-item label="音调 (Pitch)">
          <div class="slider-row">
            <el-slider
              v-model="form.pitch"
              :min="sliderConfig.pitch.min"
              :max="sliderConfig.pitch.max"
              :step="sliderConfig.pitch.step"
              :format-tooltip="sliderTooltip.pitch"
            />
          </div>
        </el-form-item>
      </div>

      <div class="form-footer">
        <el-button type="primary">
          开始转换
        </el-button>
      </div>
    </el-form>
  </el-card>
</template>

<style scoped>
.tts-form {
  width: 100%;
}

.tts-form :deep(.el-card__body) {
  padding-top: 0;
}

.form-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.form-title {
  margin: 0 0 0.25rem;
  font-weight: 600;
}

.form-body {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.form-section {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 5px 0;
}

.section-title {
  margin: 0;
  font-size: 0.9rem;
  color: var(--el-text-color-secondary);
}

.slider-row {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  width: 100%;
}

.slider-row .el-slider {
  flex: 1;
}

.form-footer {
  display: flex;
  gap: 0.75rem;
}

@media (max-width: 480px) {
  .slider-row {
    flex-direction: column;
    align-items: stretch;
  }

  .form-footer {
    flex-direction: column;
  }
}
</style>
