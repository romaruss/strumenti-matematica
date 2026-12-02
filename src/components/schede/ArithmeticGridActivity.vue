<script setup lang="ts">
import { computed } from 'vue'
import type { ArithmeticGridConfig } from '@shared/schema'
import { generateArithmeticOperations } from '@/lib/arithmetic'

const props = defineProps<{ config: ArithmeticGridConfig }>()

const operations = computed(() => generateArithmeticOperations(props.config))
</script>

<template>
  <div class="flex h-full flex-col gap-[1mm] overflow-hidden">
    <p class="shrink-0 text-[0.62rem] font-bold leading-tight text-slate-700">
      {{ config.instruction }}
    </p>

    <div
      class="grid min-h-0 flex-1 gap-[1mm]"
      :style="{ gridTemplateColumns: `repeat(${config.columns}, minmax(0, 1fr))` }"
    >
      <div
        v-for="(operation, index) in operations"
        :key="index"
        class="op-box"
        :class="{ 'op-box--grid': config.showSquaredGrid }"
      >
        <span class="op-expression">
          {{ operation.left }} {{ operation.symbol }} {{ operation.right }} =
        </span>
        <span class="op-answer" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.op-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1mm;
  min-width: 0;
  padding: 0.6mm 1.2mm;
  border: 0.3mm solid #cbd5e1;
  border-radius: 1.2mm;
  overflow: hidden;
  background-color: #ffffff;
}

.op-box--grid {
  background-image:
    linear-gradient(#e2e8f0 0.2mm, transparent 0.2mm),
    linear-gradient(90deg, #e2e8f0 0.2mm, transparent 0.2mm);
  background-size: 2mm 2mm;
}

.op-expression {
  font-size: 0.68rem;
  font-weight: 700;
  white-space: nowrap;
  color: #1e293b;
}

.op-answer {
  flex: 1;
  min-width: 4mm;
  min-height: 0.9em;
  border-bottom: 0.3mm solid #94a3b8;
}
</style>
