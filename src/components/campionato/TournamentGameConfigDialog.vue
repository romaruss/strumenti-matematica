<script setup lang="ts">
import ArmadioConfigFields from '@/components/game/ArmadioConfigFields.vue';
import EquivalenzeConfigFields from '@/components/game/EquivalenzeConfigFields.vue';
import OperazioniConfigFields from '@/components/game/OperazioniConfigFields.vue';
import SommeConfigFields from '@/components/game/SommeConfigFields.vue';
import TabellineConfigFields from '@/components/game/TabellineConfigFields.vue';
import VerbConfigFields from '@/components/game/VerbConfigFields.vue';
import VerbGuessConfigFields from '@/components/game/VerbGuessConfigFields.vue';
import ConfigPanel from '@/components/ui/ConfigPanel.vue';
import { usePersistentState } from '@/composables/usePersistentState';
import {
  DEFAULT_ARMADIO_CONFIG,
  DEFAULT_EQUIVALENZE_CONFIG,
  DEFAULT_OPERAZIONI_CONFIG,
  DEFAULT_SOMME_CONFIG,
  DEFAULT_TABELLINE_CONFIG,
  type ArmadioConfig,
  type EquivalenzeConfig,
  type OperazioniConfig,
  type SommeConfig,
  type TabellineConfig,
} from '@/utils/gameConfig';
import {
  createDefaultVerbConfig,
  createDefaultVerbGuessConfig,
  type VerbGameConfig,
  type VerbGuessConfig,
} from '@/utils/generateVerb';
import type { TournamentGameDefinition } from '@/config/tournamentGames';

defineProps<{
  open: boolean;
  game: TournamentGameDefinition | null;
}>();

const emit = defineEmits<{ (e: 'close'): void }>();

const operazioni = usePersistentState<OperazioniConfig>(
  'operazioni-config',
  DEFAULT_OPERAZIONI_CONFIG,
);
const tabelline = usePersistentState<TabellineConfig>('tabelline-config', DEFAULT_TABELLINE_CONFIG);
const somme = usePersistentState<SommeConfig>('somme-config', DEFAULT_SOMME_CONFIG);
const armadio = usePersistentState<ArmadioConfig>('armadio-config', DEFAULT_ARMADIO_CONFIG);
const equivalenze = usePersistentState<EquivalenzeConfig>('equivalenze-config', {
  ...DEFAULT_EQUIVALENZE_CONFIG,
  families: { ...DEFAULT_EQUIVALENZE_CONFIG.families },
});
if (typeof equivalenze.value.includeThousands !== 'boolean') {
  equivalenze.value.includeThousands = false;
}
const coniugazione = usePersistentState<VerbGameConfig>(
  'verbi-coniugazione-config',
  createDefaultVerbConfig(),
);
const forma = usePersistentState<VerbGameConfig>('verbi-forma-config', createDefaultVerbConfig());
const caratteristiche = usePersistentState<VerbGuessConfig>(
  'verbi-caratteristiche-config',
  createDefaultVerbGuessConfig(),
);
</script>

<template>
  <ConfigPanel
    :open="open"
    :title="game ? `Configura ${game.title}` : 'Configurazione gioco'"
    max-width="max-w-2xl"
    @close="emit('close')"
  >
    <p class="mb-4 rounded-xl bg-brand-50 p-3 text-sm text-slate-600">
      Le impostazioni restano salvate su questo dispositivo e vengono congelate nel torneo quando lo
      crei.
    </p>

    <OperazioniConfigFields
      v-if="game?.key === '/operazioni'"
      v-model="operazioni"
      hide-challenge
    />
    <EquivalenzeConfigFields
      v-else-if="game?.key === '/equivalenze'"
      v-model="equivalenze"
      hide-challenge
    />
    <TabellineConfigFields
      v-else-if="game?.key === '/tabelline'"
      v-model="tabelline"
      hide-challenge
    />
    <SommeConfigFields v-else-if="game?.key === '/somme'" v-model="somme" hide-challenge />
    <ArmadioConfigFields
      v-else-if="game?.key === '/armadio-100'"
      v-model="armadio"
      hide-challenge
    />
    <VerbConfigFields
      v-else-if="game?.key === '/verbi-coniugazione'"
      v-model="coniugazione"
      hide-challenge
    />
    <VerbConfigFields v-else-if="game?.key === '/verbi-forma'" v-model="forma" hide-challenge />
    <VerbGuessConfigFields
      v-else-if="game?.key === '/verbi-caratteristiche'"
      v-model="caratteristiche"
      hide-challenge
    />
    <p v-else class="rounded-xl bg-slate-50 p-4 text-slate-500">
      Questo gioco non ha impostazioni da configurare.
    </p>
  </ConfigPanel>
</template>
