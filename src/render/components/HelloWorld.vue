<script setup lang="ts">
import {
  Check,
  Delete,
  Edit,
  Message,
  Search,
  Star,
} from '@element-plus/icons-vue'

const baseButtons = [
  { label: 'Default' },
  { label: 'Primary', type: 'primary' },
  { label: 'Success', type: 'success' },
  { label: 'Info', type: 'info' },
  { label: 'Warning', type: 'warning' },
  { label: 'Danger', type: 'danger' },
]

const iconButtons = [
  { icon: Search },
  { icon: Edit, type: 'primary' },
  { icon: Check, type: 'success' },
  { icon: Message, type: 'info' },
  { icon: Star, type: 'warning' },
  { icon: Delete, type: 'danger' },
]
</script>

<template>
  <div class="button-example">
    <div class="button-row">
      <el-button
        v-for="btn in baseButtons"
        :key="`solid-${btn.label}`"
        :type="btn.type"
      >
        {{ btn.label }}
      </el-button>
    </div>

    <div class="button-row">
      <el-button
        v-for="btn in baseButtons"
        :key="`plain-${btn.label}`"
        :type="btn.type"
        plain
      >
        {{ btn.label }}
      </el-button>
    </div>

    <div class="button-row">
      <el-button
        v-for="btn in baseButtons"
        :key="`round-${btn.label}`"
        :type="btn.type"
        round
      >
        {{ btn.label }}
      </el-button>
    </div>

    <div class="button-row">
      <el-button
        v-for="(btn, index) in iconButtons"
        :key="`icon-${index}`"
        :type="btn.type"
        circle
        :icon="btn.icon"
      />
    </div>
  </div>
</template>

<style scoped>
.button-example {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.button-row {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: center;
}
</style>
