<script setup lang="ts">
import { computed } from 'vue'
import type { ClozeConfig } from '@shared/schema'

const props = defineProps<{ config: ClozeConfig }>()

const segments = computed(() =>
  props.config.text.split(/(_{3,})/).map((text) => ({
    text,
    isBlank: /^_{3,}$/.test(text),
  })),
)
</script>

<template>
  <div class="cloze">
    <p class="instruction">{{ config.instruction }}</p>

    <div v-if="config.showWordBank && config.wordBank.length" class="word-bank">
      <span class="word-bank-label">Parole:</span>
      <span v-for="word in config.wordBank" :key="word" class="word">{{ word }}</span>
    </div>

    <p class="text">
      <template v-for="(segment, index) in segments" :key="index">
        <span v-if="segment.isBlank" class="blank" />
        <template v-else>{{ segment.text }}</template>
      </template>
    </p>
  </div>
</template>

<style scoped>
.cloze {
  display: flex;
  height: 100%;
  flex-direction: column;
  gap: 1mm;
  overflow: hidden;
}

.instruction {
  flex-shrink: 0;
  margin: 0;
  font-size: 0.62rem;
  font-weight: 700;
  line-height: 1.25;
  color: #334155;
}

.word-bank {
  display: flex;
  flex-shrink: 0;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 1.2mm;
  padding: 0.8mm 1.2mm;
  border: 0.3mm dashed #cbd5e1;
  border-radius: 1.2mm;
  font-size: 0.6rem;
  color: #475569;
}

.word-bank-label {
  font-weight: 800;
}

.word {
  padding: 0 1mm;
  border-radius: 1mm;
  background: #f1f5f9;
}

.text {
  min-height: 0;
  flex: 1;
  margin: 0;
  overflow: hidden;
  white-space: pre-wrap;
  font-size: 0.68rem;
  line-height: 2;
  color: #1e293b;
}

.blank {
  display: inline-block;
  width: 14mm;
  height: 0.95em;
  margin: 0 0.8mm;
  border-bottom: 0.3mm solid #475569;
  vertical-align: baseline;
}
</style>
