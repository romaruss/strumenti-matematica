<script setup lang="ts">
import { ref } from 'vue';
import GameLayout from '@/components/game/GameLayout.vue';
import QuantitaOcchioBoard from '@/components/game/QuantitaOcchioBoard.vue';
import QuantitaOcchioConfigFields from '@/components/game/QuantitaOcchioConfigFields.vue';
import ConfigPanel from '@/components/ui/ConfigPanel.vue';
import GameButton from '@/components/ui/GameButton.vue';
import { usePersistentState } from '@/composables/usePersistentState';
import {
  DEFAULT_QUANTITA_OCCHIO_CONFIG,
  QUANTITA_OCCHIO_OPTIONS,
  type QuantitaOcchioConfig,
} from '@/utils/gameConfig';

const config = usePersistentState<QuantitaOcchioConfig>(
  'quantita-occhio-config',
  DEFAULT_QUANTITA_OCCHIO_CONFIG,
);

if (
  !QUANTITA_OCCHIO_OPTIONS.includes(
    config.value.dotCount as (typeof QUANTITA_OCCHIO_OPTIONS)[number],
  )
) {
  config.value.dotCount = DEFAULT_QUANTITA_OCCHIO_CONFIG.dotCount;
}

const showConfig = ref(false);
const board = ref<{ reset: () => void } | null>(null);

function toggleConfig() {
  showConfig.value = !showConfig.value;
}

function resetSelection() {
  board.value?.reset();
}
</script>

<template>
  <GameLayout
    title="Quantità a occhio"
    emoji="👀"
    subtitle="Osserva i pallini e colora quelli che vuoi con un clic o un rettangolo"
  >
    <template #actions>
      <GameButton variant="secondary" @click="toggleConfig"> ⚙️ Configurazione </GameButton>
    </template>

    <template #config>
      <ConfigPanel
        :open="showConfig"
        title="Configurazione"
        max-width="max-w-xl"
        @close="toggleConfig"
      >
        <QuantitaOcchioConfigFields v-model="config" />
      </ConfigPanel>
    </template>

    <div class="flex min-h-[26rem] flex-col gap-4">
      <QuantitaOcchioBoard ref="board" :count="config.dotCount" />

      <div class="flex flex-wrap items-center justify-center gap-3">
        <GameButton variant="secondary" @click="resetSelection"> ↺ Ripristina i colori </GameButton>
        <p class="text-sm text-slate-500">
          Trascina sul vuoto per selezionare un'area. Tocca un pallino, oppure trascina da un
          pallino all'altro, per cambiare colore.
        </p>
      </div>
    </div>
  </GameLayout>
</template>
