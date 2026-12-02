<script setup lang="ts">
import type { TrueFalseConfig } from '@shared/schema'

defineProps<{ config: TrueFalseConfig }>()
</script>

<template>
  <div class="tf">
    <p class="instruction">{{ config.instruction }}</p>

    <ol class="statements">
      <li v-for="(statement, index) in config.statements" :key="statement.id">
        <span class="num">{{ index + 1 }}.</span>
        <span class="text">{{ statement.text }}</span>
        <span class="answer">
          <span class="hint">V / F</span>
          <span class="blank" />
        </span>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.tf {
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

.statements {
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  gap: 1.2mm;
  margin: 0;
  padding: 0;
  list-style: none;
}

.statements li {
  display: flex;
  align-items: baseline;
  gap: 1mm;
  font-size: 0.66rem;
  line-height: 1.3;
  color: #1e293b;
}

.num {
  flex-shrink: 0;
  font-weight: 800;
  color: #475569;
}

.text {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}

.answer {
  display: inline-flex;
  flex-shrink: 0;
  align-items: baseline;
  gap: 1mm;
}

.hint {
  font-size: 0.55rem;
  font-weight: 700;
  color: #94a3b8;
}

.blank {
  display: inline-block;
  width: 8mm;
  height: 0.9em;
  border-bottom: 0.3mm solid #64748b;
}
</style>
