<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    columns: { key: string; label: string }[]
    rows: Record<string, unknown>[]
    title?: string
    compact?: boolean
    split?: boolean
  }>(),
  { compact: false, split: false },
)

const rowChunks = computed(() => {
  if (!props.split || props.rows.length <= 10) return [props.rows]
  const middle = Math.ceil(props.rows.length / 2)
  return [props.rows.slice(0, middle), props.rows.slice(middle)]
})
</script>

<template>
  <div
    :class="
      compact
        ? 'rounded-2xl bg-white p-3 shadow-fun ring-1 ring-brand-100'
        : 'mt-6 rounded-4xl bg-white p-6 shadow-fun ring-1 ring-brand-100'
    "
  >
    <h3
      v-if="title"
      class="text-center font-bold text-brand-700"
      :class="compact ? 'mb-2 text-lg' : 'mb-4 text-2xl'"
    >
      {{ title }}
    </h3>
    <div :class="compact && rowChunks.length > 1 ? 'grid gap-x-4 sm:grid-cols-2' : ''">
      <div v-for="(chunk, chunkIndex) in rowChunks" :key="chunkIndex" class="overflow-x-auto">
        <table class="w-full border-separate border-spacing-y-1 text-center">
          <thead>
            <tr>
              <th
                v-for="col in columns"
                :key="col.key"
                class="font-display text-brand-700"
                :class="compact ? 'px-2 py-1 text-sm' : 'px-4 py-2'"
              >
                {{ col.label }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, index) in chunk" :key="index" class="bg-brand-50">
              <td
                v-for="col in columns"
                :key="col.key"
                class="font-semibold text-slate-700"
                :class="compact ? 'px-2 py-1 text-sm' : 'px-4 py-2'"
              >
                {{ row[col.key] }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
