<script setup lang="ts">
import type { ActivityDefinition } from '@shared/schema'
import ArithmeticGridActivity from './ArithmeticGridActivity.vue'
import MatchingActivity from './MatchingActivity.vue'
import ClozeActivity from './ClozeActivity.vue'
import TrueFalseActivity from './TrueFalseActivity.vue'
import OpenQuestionsActivity from './OpenQuestionsActivity.vue'
import CanvaDesignActivity from './CanvaDesignActivity.vue'

defineProps<{ activity: ActivityDefinition }>()
</script>

<template>
  <ArithmeticGridActivity
    v-if="activity.payload.type === 'arithmetic_grid'"
    :config="activity.payload.config"
  />
  <MatchingActivity
    v-else-if="activity.payload.type === 'matching'"
    :config="activity.payload.config"
  />
  <ClozeActivity
    v-else-if="activity.payload.type === 'cloze'"
    :config="activity.payload.config"
  />
  <TrueFalseActivity
    v-else-if="activity.payload.type === 'true_false'"
    :config="activity.payload.config"
  />
  <OpenQuestionsActivity
    v-else-if="activity.payload.type === 'open_questions'"
    :config="activity.payload.config"
  />
  <CanvaDesignActivity
    v-else-if="activity.payload.type === 'canva_design'"
    :config="activity.payload.config"
  />
  <div
    v-else
    class="flex h-full items-center justify-center p-[2mm] text-center text-[0.6rem] text-slate-400"
  >
    Anteprima non disponibile per questo tipo di attività.
  </div>
</template>
