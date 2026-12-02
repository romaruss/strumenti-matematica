<script setup lang="ts">
defineProps<{
  columns: { key: string; label: string }[]
  rows: Record<string, unknown>[]
  title?: string
}>()
</script>

<template>
  <div class="mt-6 rounded-4xl bg-white p-6 shadow-fun ring-1 ring-brand-100">
    <h3 v-if="title" class="mb-4 text-center text-2xl font-bold text-brand-700">{{ title }}</h3>
    <div class="overflow-x-auto">
      <table class="w-full border-separate border-spacing-y-1 text-center">
        <thead>
          <tr>
            <th v-for="col in columns" :key="col.key" class="px-4 py-2 font-display text-brand-700">
              {{ col.label }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in rows" :key="index" class="bg-brand-50">
            <td
              v-for="col in columns"
              :key="col.key"
              class="px-4 py-2 font-semibold text-slate-700"
            >
              {{ row[col.key] }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
