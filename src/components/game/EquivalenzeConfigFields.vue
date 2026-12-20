<script setup lang="ts">
import { computed, watch } from 'vue';
import ChallengeToggle from '@/components/game/ChallengeToggle.vue';
import DuelOrderToggle from '@/components/game/DuelOrderToggle.vue';
import SoundToggle from '@/components/ui/SoundToggle.vue';
import { EQUIVALENZA_FAMILIES } from '@/utils/generateEquivalenza';
import type { EquivalenzeConfig } from '@/utils/gameConfig';

withDefaults(defineProps<{ hideChallenge?: boolean }>(), { hideChallenge: false });

const config = defineModel<EquivalenzeConfig>({ required: true });

const thousandsAvailable = computed(
  () => config.value.families.massa || config.value.families.numeri,
);

watch(
  () => config.value.showScale,
  (showScale) => {
    if (showScale) return;
    config.value.tableMode = false;
  },
);

watch(
  thousandsAvailable,
  (available) => {
    if (!available) config.value.includeThousands = false;
  },
  { immediate: true },
);

watch(
  () => config.value.challenge,
  (challenge) => {
    if (challenge) config.value.digitalAnswer = true;
  },
);
</script>

<template>
  <div class="space-y-4">
    <div class="rounded-2xl bg-brand-50 p-4">
      <h4 class="mb-2 font-display text-lg font-bold text-brand-700">Tipi di equivalenze</h4>
      <div class="grid gap-2 sm:grid-cols-2">
        <label
          v-for="family in EQUIVALENZA_FAMILIES"
          :key="family.id"
          class="flex cursor-pointer items-center gap-2 rounded-xl bg-white px-3 py-2 ring-1 ring-brand-100"
        >
          <input v-model="config.families[family.id]" type="checkbox" class="fun-check" />
          <span class="font-semibold text-slate-700">{{ family.emoji }} {{ family.label }}</span>
        </label>
      </div>
      <div class="mt-3 border-t border-brand-100 pt-3">
        <label
          class="flex items-center gap-2"
          :class="thousandsAvailable ? 'cursor-pointer' : 'cursor-not-allowed opacity-40'"
          :title="
            thousandsAvailable
              ? 'Include megagrammi, centinaia e decine di kg. I numeri includono già milioni, centinaia e decine di migliaia.'
              : 'Disponibile con Grammi o Numeri attivi.'
          "
        >
          <input
            v-model="config.includeThousands"
            type="checkbox"
            class="fun-check"
            :disabled="!thousandsAvailable"
          />
          <span class="font-semibold text-slate-700">Ordine delle migliaia</span>
        </label>
        <p class="mt-1 text-xs text-slate-500">
          Aggiunge megagrammi, centinaia e decine di kg. Per i numeri sono già presenti milioni,
          centinaia e decine di migliaia.
        </p>
      </div>
    </div>

    <div class="grid gap-3 rounded-2xl bg-fun-teal/10 p-4 sm:grid-cols-2">
      <label class="flex cursor-pointer items-center gap-2">
        <input v-model="config.includeSubmultiples" type="checkbox" class="fun-check" />
        <span class="font-semibold text-slate-700">Includi i sottomultipli</span>
      </label>
      <label class="flex cursor-pointer items-center gap-2">
        <input v-model="config.allowComma" type="checkbox" class="fun-check" />
        <span class="font-semibold text-slate-700">Consenti la virgola</span>
      </label>
      <p class="text-xs text-slate-500 sm:col-span-2">
        Senza virgola le equivalenze usano solo zeri e numeri interi.
      </p>
    </div>

    <div class="space-y-2 rounded-2xl bg-fun-amber/10 p-4">
      <label class="flex cursor-pointer items-center gap-2">
        <input v-model="config.showScale" type="checkbox" class="fun-check" />
        <span class="font-semibold text-slate-700">Mostra la scala delle unità</span>
      </label>
      <div class="grid gap-2 sm:grid-cols-2">
        <label
          class="flex items-center gap-2"
          :class="config.showScale ? 'cursor-pointer' : 'cursor-not-allowed opacity-40'"
          title="Aggiungi o togli gli zeri nei quadratini sotto le marche per completare l'equivalenza."
        >
          <input
            v-model="config.tableMode"
            type="checkbox"
            class="fun-check"
            :disabled="!config.showScale"
            title="Aggiungi o togli gli zeri nei quadratini sotto le marche per completare l'equivalenza."
          />
          <span class="font-semibold text-slate-700">Modalità tabella</span>
        </label>
      </div>
      <p class="text-xs text-slate-500">
        La modalità tabella richiede la scala e sostituisce la risposta digitale.
      </p>
    </div>

    <div class="grid gap-4 rounded-2xl bg-brand-50 p-4 sm:grid-cols-2">
      <div>
        <label class="mb-1 block font-semibold text-slate-700">Quante equivalenze</label>
        <select v-model.number="config.questionsCount" class="fun-input">
          <option v-for="n in [5, 10, 15, 20]" :key="n" :value="n">{{ n }}</option>
        </select>
      </div>
      <div>
        <label class="mb-1 block font-semibold text-slate-700">
          {{
            config.timerEnabled
              ? `Tempo per equivalenza: ${config.gameTimer}s`
              : 'Timer disattivato'
          }}
        </label>
        <input
          v-model.number="config.gameTimer"
          type="range"
          min="5"
          max="60"
          class="w-full accent-brand-600"
          :disabled="!config.timerEnabled"
        />
      </div>
      <label class="flex items-center gap-2">
        <input v-model="config.timerEnabled" type="checkbox" class="fun-check" />
        <span class="font-semibold text-slate-700">Attiva il timer</span>
      </label>
      <div class="flex items-center">
        <SoundToggle v-model="config.enableSound" />
      </div>
      <label class="flex items-center gap-2 sm:col-span-2">
        <input
          v-model="config.digitalAnswer"
          type="checkbox"
          class="fun-check"
          :disabled="config.tableMode"
        />
        <span class="font-semibold text-slate-700">Risposta digitale</span>
      </label>
      <p v-if="config.tableMode" class="text-xs text-slate-500 sm:col-span-2">
        La modalità tabella sostituisce la risposta digitale.
      </p>
      <p v-else-if="config.timerEnabled" class="text-xs text-slate-500 sm:col-span-2">
        Con il timer attivo la domanda passa da sola allo scadere del tempo.
      </p>
      <p v-else class="text-xs text-slate-500 sm:col-span-2">
        Con il timer disattivato compare il pulsante “Prossima” accanto a Stop.
      </p>
    </div>

    <div v-if="!hideChallenge" class="space-y-2">
      <ChallengeToggle v-model="config.challenge" />
      <DuelOrderToggle v-if="config.challenge" v-model="config.differentOrder" />
      <p v-if="config.challenge" class="mt-2 text-sm text-slate-500">
        In modalità Sfida ogni giocatore ha la sua scala e il suo tempo.
      </p>
      <p v-else-if="!config.digitalAnswer" class="mt-2 text-sm text-slate-500">
        Attiva “Risposta digitale” per feedback immediato e punteggio.
      </p>
    </div>
  </div>
</template>
