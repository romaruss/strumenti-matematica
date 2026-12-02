<script setup lang="ts">
import type { OpenQuestionsConfig } from '@shared/schema'

defineProps<{ config: OpenQuestionsConfig }>()
</script>

<template>
  <div class="open">
    <p class="instruction">{{ config.instruction }}</p>

    <ol class="questions">
      <li v-for="(question, index) in config.questions" :key="question.id">
        <p class="qtext">
          <span class="num">{{ index + 1 }}.</span>
          <span class="text">{{ question.text }}</span>
        </p>
        <div class="lines">
          <span v-for="line in question.lines" :key="line" class="line" />
        </div>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.open {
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

.questions {
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  gap: 1.5mm;
  margin: 0;
  padding: 0;
  overflow: hidden;
  list-style: none;
}

.questions li {
  min-height: 0;
}

.qtext {
  display: flex;
  align-items: baseline;
  gap: 1mm;
  margin: 0;
  font-size: 0.66rem;
  line-height: 1.25;
  color: #1e293b;
}

.num {
  flex-shrink: 0;
  font-weight: 800;
  color: #475569;
}

.text {
  min-width: 0;
  overflow-wrap: anywhere;
}

.lines {
  display: flex;
  flex-direction: column;
  margin-top: 0.6mm;
}

.line {
  display: block;
  height: 5.5mm;
  border-bottom: 0.3mm solid #94a3b8;
}
</style>
