<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import ConfigPanel from '@/components/ui/ConfigPanel.vue';
import GameButton from '@/components/ui/GameButton.vue';
import SoundToggle from '@/components/ui/SoundToggle.vue';
import TimerHourglass from '@/components/timer/TimerHourglass.vue';
import TimerRing from '@/components/timer/TimerRing.vue';
import TimerRocket from '@/components/timer/TimerRocket.vue';
import { useCountdownTimer } from '@/composables/useCountdownTimer';
import { useGameFocus } from '@/composables/useGameFocus';
import { usePersistentState } from '@/composables/usePersistentState';
import { useSound } from '@/composables/useSound';
import { useTimerPiP } from '@/composables/useTimerPiP';
import {
  DEFAULT_TIMER_CONFIG,
  TIMER_STYLES,
  isTimerStyle,
  type TimerConfig,
} from '@/utils/toolConfig';
import { formatClock } from '@/utils/timeFormat';

const config = usePersistentState<TimerConfig>('timer-tool-config', {
  ...DEFAULT_TIMER_CONFIG,
});
if (!isTimerStyle(config.value.style)) config.value.style = 'ring';
if (typeof config.value.sound !== 'boolean') config.value.sound = true;
config.value.minutes = clampMinutes(config.value.minutes);
config.value.seconds = clampSeconds(config.value.seconds);

const showConfig = ref(false);
const sound = useSound();
const { setFocused } = useGameFocus();

const timer = useCountdownTimer({
  onFinish: () => {
    if (config.value.sound) sound.play();
  },
});

const durationMs = computed(
  () => (clampMinutes(config.value.minutes) * 60 + clampSeconds(config.value.seconds)) * 1000,
);
const timerStyle = computed(() => config.value.style);
const presets = [
  { label: '30 sec', minutes: 0, seconds: 30 },
  { label: '1 min', minutes: 1, seconds: 0 },
  { label: '3 min', minutes: 3, seconds: 0 },
  { label: '5 min', minutes: 5, seconds: 0 },
  { label: '10 min', minutes: 10, seconds: 0 },
  { label: '15 min', minutes: 15, seconds: 0 },
];
const clock = computed(() => formatClock(timer.remainingMs.value));
const canStart = computed(() => durationMs.value > 0);
const hasProgress = computed(
  () =>
    timer.isRunning.value ||
    timer.isFinished.value ||
    timer.remainingMs.value !== timer.durationMs.value,
);
const statusLabel = computed(() => {
  if (timer.isFinished.value) return 'Tempo scaduto!';
  if (timer.isRunning.value) return 'Timer in corso';
  if (timer.remainingMs.value < timer.durationMs.value) return 'In pausa';
  return 'Pronto a partire';
});
const startLabel = computed(() => {
  if (timer.isRunning.value) return '⏸️ Pausa';
  if (timer.isFinished.value || timer.remainingMs.value <= 0) return '🔄 Ricomincia';
  if (timer.remainingMs.value < timer.durationMs.value) return '▶️ Riprendi';
  return '▶️ Avvia';
});

function clampMinutes(value: number) {
  return Math.min(99, Math.max(0, Math.floor(Number(value) || 0)));
}

function clampSeconds(value: number) {
  return Math.min(59, Math.max(0, Math.floor(Number(value) || 0)));
}

function applyPreset(minutes: number, seconds: number) {
  if (timer.isRunning.value) return;
  config.value.minutes = minutes;
  config.value.seconds = seconds;
  timer.reset(durationMs.value);
}

function onMinutesInput(event: Event) {
  const value = Number((event.target as HTMLInputElement).value);
  config.value.minutes = clampMinutes(value);
  if (!timer.isRunning.value) timer.reset(durationMs.value);
}

function onSecondsInput(event: Event) {
  const value = Number((event.target as HTMLInputElement).value);
  config.value.seconds = clampSeconds(value);
  if (!timer.isRunning.value) timer.reset(durationMs.value);
}

function toggleTimer() {
  if (timer.isRunning.value) {
    timer.pause();
    return;
  }
  if (!canStart.value) {
    showConfig.value = true;
    return;
  }
  if (timer.isFinished.value || timer.remainingMs.value <= 0) {
    timer.reset(durationMs.value);
  }
  timer.start();
}

function resetTimer() {
  timer.reset(durationMs.value);
}

function addMinute() {
  timer.add(60_000);
}

const {
  supported: pipSupported,
  isOpen: pipOpen,
  error: pipError,
  toggle: togglePiP,
} = useTimerPiP({
  remainingMs: timer.remainingMs,
  durationMs: timer.durationMs,
  isRunning: timer.isRunning,
  isFinished: timer.isFinished,
  style: timerStyle,
  onToggle: toggleTimer,
  onReset: resetTimer,
  onAddMinute: addMinute,
  onRefresh: timer.refresh,
});

watch(
  durationMs,
  (value) => {
    if (!timer.isRunning.value) timer.setDuration(value);
  },
  { immediate: true },
);

watch(
  () => timer.isRunning.value,
  (running) => setFocused(running),
);
</script>

<template>
  <section class="page-wrap">
    <div class="page-toolbar">
      <div class="min-w-0">
        <h1 class="truncate font-display text-2xl font-bold text-brand-700 sm:text-3xl">
          Timer di classe ⏱️
        </h1>
        <p class="hidden truncate text-sm text-slate-500 sm:block">
          Scegli la durata e la grafica, poi avvia il conto alla rovescia.
        </p>
      </div>
      <div class="flex shrink-0 items-center gap-2">
        <GameButton variant="secondary" size="sm" @click="showConfig = true">
          ⚙️ Configura
        </GameButton>
        <GameButton
          class="hidden sm:inline-flex"
          variant="secondary"
          size="sm"
          :title="
            pipSupported
              ? 'Apri il timer in una finestra sempre in primo piano (Picture-in-Picture)'
              : 'Disponibile su Chrome, Edge e Opera desktop'
          "
          @click="togglePiP"
        >
          {{ pipOpen ? '📌 Chiudi mini' : '📌 Primo piano' }}
        </GameButton>
        <GameButton
          class="hidden sm:inline-flex"
          variant="secondary"
          size="sm"
          :disabled="timer.isRunning.value"
          @click="resetTimer"
        >
          🔄 Azzera
        </GameButton>
      </div>
    </div>

    <p
      v-if="pipError"
      class="mb-3 rounded-2xl bg-fun-red/10 px-4 py-2 text-sm font-semibold text-fun-red"
      role="alert"
    >
      {{ pipError }}
    </p>

    <div class="flex flex-col gap-4 lg:min-h-0 lg:flex-1">
      <div class="order-2 lg:order-1 lg:min-h-0 lg:flex-1">
        <Transition name="fade" mode="out-in">
          <TimerRing
            v-if="config.style === 'ring'"
            key="ring"
            :remaining-ms="timer.remainingMs.value"
            :duration-ms="timer.durationMs.value"
            :running="timer.isRunning.value"
            :finished="timer.isFinished.value"
          />
          <TimerHourglass
            v-else-if="config.style === 'hourglass'"
            key="hourglass"
            :remaining-ms="timer.remainingMs.value"
            :duration-ms="timer.durationMs.value"
            :running="timer.isRunning.value"
            :finished="timer.isFinished.value"
          />
          <TimerRocket
            v-else
            key="rocket"
            :remaining-ms="timer.remainingMs.value"
            :duration-ms="timer.durationMs.value"
            :running="timer.isRunning.value"
            :finished="timer.isFinished.value"
          />
        </Transition>
      </div>

      <div class="app-card order-1 grid shrink-0 grid-cols-2 gap-2 p-3 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-2 sm:p-4 lg:order-2">
        <GameButton
          class="col-span-2 w-full sm:w-auto"
          :variant="timer.isRunning.value ? 'warning' : 'success'"
          size="lg"
          :disabled="!canStart"
          @click="toggleTimer"
        >
          {{ startLabel }}
        </GameButton>
        <GameButton
          class="w-full sm:w-auto"
          variant="secondary"
          size="lg"
          :disabled="!hasProgress"
          @click="resetTimer"
        >
          🔄 Azzera
        </GameButton>
        <GameButton class="w-full sm:w-auto" variant="secondary" size="lg" @click="addMinute">
          ➕ 1 min
        </GameButton>
        <span class="hidden rounded-full bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700 sm:ml-1 sm:inline-block">
          {{ statusLabel }} · {{ clock }}
        </span>
      </div>
    </div>

    <ConfigPanel
      :open="showConfig"
      title="Configura timer di classe"
      max-width="max-w-2xl"
      @close="showConfig = false"
    >
      <div class="space-y-5">
        <div>
          <p class="font-display text-lg font-bold text-brand-700">Durata</p>
          <div class="mt-2 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
            <button
              v-for="preset in presets"
              :key="preset.label"
              type="button"
              class="min-h-[2.5rem] rounded-2xl px-2 py-1.5 text-xs font-bold transition"
              :class="
                config.minutes === preset.minutes && config.seconds === preset.seconds
                  ? 'bg-brand-600 text-white shadow-fun'
                  : 'bg-brand-50 text-brand-700 hover:bg-brand-100'
              "
              :disabled="timer.isRunning.value"
              @click="applyPreset(preset.minutes, preset.seconds)"
            >
              {{ preset.label }}
            </button>
          </div>

          <div class="mt-3 grid max-w-md grid-cols-2 gap-2">
            <label class="block text-xs font-bold text-slate-500">
              Minuti
              <input
                :value="config.minutes"
                class="fun-input mt-1 text-center text-lg"
                type="number"
                min="0"
                max="99"
                inputmode="numeric"
                :disabled="timer.isRunning.value"
                @input="onMinutesInput"
              />
            </label>
            <label class="block text-xs font-bold text-slate-500">
              Secondi
              <input
                :value="config.seconds"
                class="fun-input mt-1 text-center text-lg"
                type="number"
                min="0"
                max="59"
                inputmode="numeric"
                :disabled="timer.isRunning.value"
                @input="onSecondsInput"
              />
            </label>
          </div>
          <p v-if="timer.isRunning.value" class="mt-2 text-xs font-semibold text-fun-orange">
            Metti in pausa per cambiare durata.
          </p>
        </div>

        <div>
          <p class="font-display text-lg font-bold text-brand-700">Grafica</p>
          <div class="mt-2 grid gap-2 sm:grid-cols-3">
            <button
              v-for="style in TIMER_STYLES"
              :key="style.value"
              type="button"
              class="flex items-center gap-3 rounded-2xl p-3 text-left transition"
              :class="
                config.style === style.value
                  ? 'bg-brand-600 text-white shadow-fun'
                  : 'bg-brand-50 text-slate-700 hover:bg-brand-100'
              "
              @click="config.style = style.value"
            >
              <span
                class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-2xl"
                :class="config.style === style.value ? 'bg-white/15' : 'bg-white'"
                aria-hidden="true"
              >
                {{ style.emoji }}
              </span>
              <span class="min-w-0">
                <span class="block font-display font-bold">{{ style.label }}</span>
                <span
                  class="block text-xs font-semibold"
                  :class="config.style === style.value ? 'text-white/70' : 'text-slate-500'"
                >
                  {{ style.description }}
                </span>
              </span>
            </button>
          </div>
        </div>

        <div class="flex items-center justify-between gap-3 rounded-2xl bg-brand-50 p-3">
          <div>
            <p class="font-display font-bold text-brand-700">Campanella finale</p>
            <p class="text-xs font-semibold text-slate-500">
              Riproduce un suono quando il tempo scade.
            </p>
          </div>
          <SoundToggle v-model="config.sound" />
        </div>
      </div>
    </ConfigPanel>
  </section>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition:
    opacity 0.18s ease,
    transform 0.18s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(6px);
}
</style>
