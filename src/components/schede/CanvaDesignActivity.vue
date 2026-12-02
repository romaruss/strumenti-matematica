<script setup lang="ts">
import { computed } from 'vue'
import type { CanvaDesignConfig } from '@shared/schema'

const props = defineProps<{ config: CanvaDesignConfig }>()

const src = computed(() => `/api/canva/assets/${props.config.assetId}`)
const pdfSrc = computed(() =>
  props.config.pdfAssetId ? `/api/canva/assets/${props.config.pdfAssetId}` : '',
)
</script>

<template>
  <div class="relative h-full w-full overflow-hidden bg-white">
    <img
      v-if="config.format === 'png'"
      :src="src"
      alt=""
      class="h-full w-full object-contain"
      draggable="false"
    />
    <iframe v-else :src="src" class="h-full w-full border-0" title="Design Canva"></iframe>

    <a
      v-if="pdfSrc"
      :href="pdfSrc"
      target="_blank"
      rel="noopener"
      class="no-print absolute bottom-1 left-1 rounded bg-white/90 px-1.5 py-0.5 text-[0.5rem] font-bold text-brand-700 shadow"
    >
      PDF
    </a>
  </div>
</template>
