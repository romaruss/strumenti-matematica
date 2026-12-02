<script setup lang="ts">
import { computed } from 'vue'
import type { MatchingConfig } from '@shared/schema'
import { shuffleWithSeed } from '@/lib/shuffle'

const props = defineProps<{ config: MatchingConfig }>()

const rightOrder = computed(() => {
  const rights = props.config.pairs.map((pair) => pair.right)
  return props.config.shuffleRight ? shuffleWithSeed(rights, props.config.seed ?? 1) : rights
})

function letter(index: number): string {
  return String.fromCharCode(65 + index)
}
</script>

<template>
  <div class="matching">
    <p class="instruction">{{ config.instruction }}</p>

    <div class="columns">
      <div class="column">
        <p class="col-title">{{ config.leftTitle }}</p>
        <ol class="items">
          <li v-for="(pair, index) in config.pairs" :key="pair.id">
            <span class="num">{{ index + 1 }}.</span>
            <span class="text">{{ pair.left }}</span>
            <span v-if="config.showAnswerLines" class="blank" />
          </li>
        </ol>
      </div>

      <div class="column">
        <p class="col-title">{{ config.rightTitle }}</p>
        <ol class="items">
          <li v-for="(right, index) in rightOrder" :key="index">
            <span class="num">{{ letter(index) }}.</span>
            <span class="text">{{ right }}</span>
          </li>
        </ol>
      </div>
    </div>
  </div>
</template>

<style scoped>
.matching {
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

.columns {
  display: grid;
  min-height: 0;
  flex: 1;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 2mm;
}

.column {
  min-width: 0;
  overflow: hidden;
}

.col-title {
  margin: 0 0 0.6mm;
  font-size: 0.56rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: #64748b;
}

.items {
  display: flex;
  flex-direction: column;
  gap: 0.8mm;
  margin: 0;
  padding: 0;
  list-style: none;
}

.items li {
  display: flex;
  align-items: baseline;
  gap: 1mm;
  font-size: 0.66rem;
  line-height: 1.2;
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

.blank {
  flex-shrink: 0;
  width: 6mm;
  height: 0.9em;
  margin-left: auto;
  border-bottom: 0.3mm solid #64748b;
}
</style>
