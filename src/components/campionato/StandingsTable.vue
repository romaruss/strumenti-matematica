<script setup lang="ts">
import type { StandingRow } from '@shared/tournament'

withDefaults(
  defineProps<{
    standings: StandingRow[]
    qualifiers?: number
  }>(),
  { qualifiers: 0 },
)
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full min-w-[36rem] text-sm">
      <thead>
        <tr class="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-400">
          <th class="px-2 py-2">#</th>
          <th class="px-2 py-2">Alunno</th>
          <th class="px-2 py-2 text-center">G</th>
          <th class="px-2 py-2 text-center">V</th>
          <th class="px-2 py-2 text-center">N</th>
          <th class="px-2 py-2 text-center">P</th>
          <th class="px-2 py-2 text-center">PF</th>
          <th class="px-2 py-2 text-center">PS</th>
          <th class="px-2 py-2 text-center">DR</th>
          <th class="px-2 py-2 text-center">Pti</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(row, index) in standings"
          :key="row.participantId"
          class="border-b border-slate-50 last:border-0"
          :class="qualifiers && index < qualifiers ? 'bg-fun-green/5' : ''"
        >
          <td class="px-2 py-2 font-bold text-slate-400">{{ index + 1 }}</td>
          <td class="px-2 py-2 font-semibold text-slate-700">
            {{ row.name }}
            <span
              v-if="qualifiers && index < qualifiers"
              class="ml-1 rounded-full bg-fun-green/10 px-2 py-0.5 text-xs text-fun-green"
            >
              qualificato
            </span>
          </td>
          <td class="px-2 py-2 text-center text-slate-500">{{ row.played }}</td>
          <td class="px-2 py-2 text-center text-slate-500">{{ row.won }}</td>
          <td class="px-2 py-2 text-center text-slate-500">{{ row.drawn }}</td>
          <td class="px-2 py-2 text-center text-slate-500">{{ row.lost }}</td>
          <td class="px-2 py-2 text-center text-slate-500">{{ row.scoreFor }}</td>
          <td class="px-2 py-2 text-center text-slate-500">{{ row.scoreAgainst }}</td>
          <td class="px-2 py-2 text-center text-slate-500">
            {{ row.difference > 0 ? '+' : '' }}{{ row.difference }}
          </td>
          <td class="px-2 py-2 text-center font-display text-base font-bold text-brand-700">
            {{ row.points }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
