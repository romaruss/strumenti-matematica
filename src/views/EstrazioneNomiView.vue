<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import ConfigPanel from '@/components/ui/ConfigPanel.vue';
import GameButton from '@/components/ui/GameButton.vue';
import SoundToggle from '@/components/ui/SoundToggle.vue';
import NameCards from '@/components/tools/NameCards.vue';
import NameSlot from '@/components/tools/NameSlot.vue';
import NameWheel from '@/components/tools/NameWheel.vue';
import { usePersistentState } from '@/composables/usePersistentState';
import { useSound } from '@/composables/useSound';
import { useClassroomsStore } from '@/stores/classrooms';
import {
  DEFAULT_NAME_PICKER_CONFIG,
  NAME_PICKER_ANIMATIONS,
  NAME_PICKER_MODES,
  isNamePickerAnimation,
  isNamePickerMode,
  type NamePickerConfig,
} from '@/utils/toolConfig';

const ANIMATION_MS: Record<NamePickerConfig['animation'], number> = {
  wheel: 3600,
  slot: 2600,
  cards: 2600,
};

const config = usePersistentState<NamePickerConfig>('estrazione-nomi-config', {
  ...DEFAULT_NAME_PICKER_CONFIG,
});
if (!isNamePickerMode(config.value.mode)) config.value.mode = 'exclusion';
if (!isNamePickerAnimation(config.value.animation)) config.value.animation = 'wheel';
if (typeof config.value.sound !== 'boolean') config.value.sound = true;
if (typeof config.value.classId !== 'string') config.value.classId = '';

const classrooms = useClassroomsStore();
const sound = useSound();
const showConfig = ref(false);
const current = ref<string | null>(null);
const pendingWinner = ref<string | null>(null);
const spinning = ref(false);
const drawnNames = ref<string[]>([]);
const wheelRotation = ref(0);
let drawTimer: ReturnType<typeof setTimeout> | null = null;

const classes = computed(() => classrooms.classes);
const selectedClass = computed(
  () => classes.value.find((classroom) => classroom.id === config.value.classId) ?? null,
);
const students = computed(() => {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of selectedClass.value?.students ?? []) {
    const name = raw.trim();
    const key = name.toLocaleLowerCase('it');
    if (!name || seen.has(key)) continue;
    seen.add(key);
    result.push(name);
  }
  return result;
});
const drawnSet = computed(() => new Set(drawnNames.value));
const drawCounts = computed(() => {
  const counts = new Map<string, number>();
  for (const name of drawnNames.value) {
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return counts;
});
const eliminated = computed(() =>
  config.value.mode === 'exclusion' ? drawnNames.value : [],
);
const availableNames = computed(() =>
  config.value.mode === 'all'
    ? students.value
    : students.value.filter((name) => !drawnSet.value.has(name)),
);
const remainingCount = computed(() => availableNames.value.length);
const canDraw = computed(
  () => students.value.length > 0 && remainingCount.value > 0 && !spinning.value,
);
const history = computed(() => drawnNames.value.slice(0, 20));
const selectedMode = computed(
  () => NAME_PICKER_MODES.find((mode) => mode.value === config.value.mode) ?? NAME_PICKER_MODES[0],
);
const selectedAnimation = computed(
  () =>
    NAME_PICKER_ANIMATIONS.find((animation) => animation.value === config.value.animation) ??
    NAME_PICKER_ANIMATIONS[0],
);
const drawLabel = computed(() => {
  if (spinning.value) return 'La sorte sta decidendo…';
  if (!students.value.length) return 'Nessun nome disponibile';
  if (remainingCount.value === 0) return 'Paniere vuoto';
  if (config.value.animation === 'wheel') return '🎡 Gira la ruota';
  if (config.value.animation === 'slot') return '🎰 Tira la leva';
  return '🃏 Pesca la carta';
});
const remainingLabel = computed(() =>
  config.value.mode === 'exclusion'
    ? `${remainingCount.value} / ${students.value.length} nomi nel paniere`
    : `${students.value.length} nomi sempre nel paniere`,
);

watch(
  [classes, () => config.value.classId],
  () => {
    if (!classes.value.length) return;
    if (!classes.value.some((classroom) => classroom.id === config.value.classId)) {
      config.value.classId = classes.value[0]?.id ?? '';
    }
  },
  { immediate: true },
);

watch(
  () => config.value.classId,
  () => resetRound(),
);
watch(
  () => config.value.mode,
  () => resetRound(),
);
watch(
  () => config.value.animation,
  () => {
    pendingWinner.value = current.value;
  },
);

void classrooms.load(true);

function clearDrawTimer() {
  if (drawTimer !== null) {
    clearTimeout(drawTimer);
    drawTimer = null;
  }
}

function resetRound() {
  clearDrawTimer();
  spinning.value = false;
  pendingWinner.value = null;
  current.value = null;
  drawnNames.value = [];
  wheelRotation.value = 0;
}

function spinWheelTo(index: number) {
  if (!students.value.length) return;
  const slice = 360 / students.value.length;
  const desired = (360 - (index * slice + slice / 2)) % 360;
  const currentMod = ((wheelRotation.value % 360) + 360) % 360;
  const delta = (desired - currentMod + 360) % 360;
  wheelRotation.value += 360 * (5 + Math.floor(Math.random() * 2)) + delta;
}

function draw() {
  if (!canDraw.value) return;
  const pool = availableNames.value;
  const winner = pool[Math.floor(Math.random() * pool.length)];
  if (!winner) return;

  clearDrawTimer();
  spinning.value = true;
  current.value = null;
  pendingWinner.value = winner;
  if (config.value.animation === 'wheel') {
    spinWheelTo(students.value.indexOf(winner));
  }

  drawTimer = setTimeout(() => {
    current.value = winner;
    spinning.value = false;
    drawnNames.value = [winner, ...drawnNames.value].slice(0, 100);
    if (config.value.sound) sound.play();
    drawTimer = null;
  }, ANIMATION_MS[config.value.animation]);
}

function drawCount(name: string) {
  return drawCounts.value.get(name) ?? 0;
}

onBeforeUnmount(clearDrawTimer);
</script>

<template>
  <section class="page-wrap">
    <div class="page-toolbar">
      <div class="min-w-0">
        <h1 class="truncate font-display text-2xl font-bold text-brand-700 sm:text-3xl">
          Estrazione nomi 🎲
        </h1>
        <p class="hidden truncate text-sm text-slate-500 sm:block">
          Scegli la classe, il paniere e l’animazione. Poi lascia decidere la sorte.
        </p>
      </div>
      <div class="flex shrink-0 items-center gap-2">
        <GameButton
          variant="secondary"
          size="sm"
          :disabled="spinning"
          @click="showConfig = true"
        >
          ⚙️ Configura
        </GameButton>
        <GameButton
          class="hidden sm:inline-flex"
          variant="secondary"
          size="sm"
          :disabled="spinning || !drawnNames.length"
          @click="resetRound"
        >
          🔄 Ricomincia
        </GameButton>
      </div>
    </div>

    <div v-if="classrooms.loading && !classes.length" class="app-card p-8 text-center">
      <p class="text-4xl">🎲</p>
      <p class="mt-2 font-display text-xl font-bold text-slate-700">Caricamento classi…</p>
      <p class="mt-1 text-slate-500">Prepariamo il paniere dei nomi.</p>
    </div>

    <div v-else-if="classrooms.error && !classes.length" class="app-card p-8 text-center">
      <p class="text-4xl">⚠️</p>
      <p class="mt-2 font-display text-xl font-bold text-slate-700">{{ classrooms.error }}</p>
      <GameButton class="mt-4" variant="secondary" @click="classrooms.load(true)">
        Riprova
      </GameButton>
    </div>

    <div v-else-if="!classes.length" class="app-card p-8 text-center">
      <p class="text-5xl">📋</p>
      <h2 class="mt-3 font-display text-2xl font-bold text-brand-700">
        Serve una classe per estrarre i nomi
      </h2>
      <p class="mx-auto mt-2 max-w-md text-slate-500">
        Crea la tua prima classe con l’elenco degli alunni: poi potrai sorteggiare i nomi con
        ruota, slot machine o carte.
      </p>
      <RouterLink to="/classi" class="mt-5 inline-block">
        <GameButton size="lg">➕ Crea classe</GameButton>
      </RouterLink>
    </div>

    <div v-else class="grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_20rem] lg:overflow-hidden">
      <div class="flex min-h-0 flex-col">
        <div class="app-card flex flex-col overflow-hidden p-4 sm:p-5 lg:min-h-0 lg:flex-1">
          <div class="mb-2 flex shrink-0 items-center justify-between gap-2 sm:mb-3">
            <div class="flex min-w-0 flex-1 items-center gap-2">
              <span class="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-600 text-lg text-white shadow-fun">
                🏫
              </span>
              <div class="min-w-0">
                <p class="truncate font-display font-bold text-brand-700">
                  {{ selectedClass?.name ?? 'Classe' }}
                </p>
                <p class="truncate text-xs font-semibold text-slate-400">
                  {{ selectedMode?.emoji }} {{ selectedMode?.label }} · {{ selectedAnimation?.label }}
                </p>
              </div>
            </div>
            <span class="hidden shrink-0 whitespace-nowrap rounded-full bg-brand-50 px-2 py-1 text-[10px] font-bold text-brand-700 sm:inline-block sm:px-3 sm:py-1.5 sm:text-xs">
              {{ remainingLabel }}
            </span>
          </div>

          <div class="order-3 mt-2 flex items-center justify-center py-1 lg:order-2 lg:mt-0 lg:min-h-0 lg:flex-1 lg:overflow-hidden lg:[container-type:size]">
            <NameWheel
              v-if="config.animation === 'wheel'"
              :names="students"
              :eliminated="eliminated"
              :rotation="wheelRotation"
              :spinning="spinning"
            />
            <NameSlot
              v-else-if="config.animation === 'slot'"
              :names="availableNames"
              :spinning="spinning"
              :winner="pendingWinner"
            />
            <NameCards
              v-else
              :names="availableNames"
              :spinning="spinning"
              :winner="pendingWinner"
            />
          </div>

          <div class="order-4 mt-3 shrink-0 rounded-3xl bg-gradient-to-r from-brand-50 via-white to-fun-pink/10 p-3 text-center ring-1 ring-brand-100">
            <p class="text-[10px] font-black uppercase tracking-[0.22em] text-brand-400">
              {{ spinning ? 'Estrazione in corso' : current ? 'Nome estratto' : 'Paniere pronto' }}
            </p>
            <p
              v-if="current"
              class="animate-pop font-display text-3xl font-black text-brand-700 sm:text-4xl"
            >
              🎉 {{ current }} 🎉
            </p>
            <p v-else-if="spinning" class="animate-pulse font-display text-2xl font-bold text-slate-500">
              La sorte sta mescolando i nomi…
            </p>
            <p v-else class="font-display text-xl font-bold text-slate-500">
              Premi il pulsante per estrarre un nome.
            </p>
          </div>

          <div class="order-2 mt-1 flex shrink-0 flex-wrap items-center justify-center gap-2 lg:order-4 lg:mt-3">
            <GameButton
              v-if="remainingCount > 0 || spinning"
              class="sm:px-7 sm:py-3.5 sm:text-lg"
              size="md"
              :disabled="!canDraw"
              @click="draw"
            >
              {{ drawLabel }}
            </GameButton>
            <GameButton
              v-else
              class="sm:px-7 sm:py-3.5 sm:text-lg"
              size="md"
              variant="success"
              @click="resetRound"
            >
              ♻️ Ricarica il paniere
            </GameButton>
            <GameButton
              class="sm:px-7 sm:py-3.5 sm:text-lg"
              variant="secondary"
              size="md"
              :disabled="spinning || !drawnNames.length"
              @click="resetRound"
            >
              🔄 Azzera
            </GameButton>
          </div>
        </div>
      </div>

      <aside class="space-y-3 lg:flex lg:min-h-0 lg:flex-col lg:gap-3 lg:space-y-0 lg:overflow-hidden">
        <div class="app-card shrink-0 p-3 sm:p-4">
          <div class="grid grid-cols-2 gap-2">
            <div class="rounded-2xl bg-brand-50 p-2.5 text-center sm:p-3">
              <p class="font-display text-2xl font-black text-brand-700">{{ students.length }}</p>
              <p class="text-[10px] font-bold uppercase tracking-wide text-brand-400">Alunni</p>
            </div>
            <div class="rounded-2xl bg-fun-pink/10 p-2.5 text-center sm:p-3">
              <p class="font-display text-2xl font-black text-fun-pink">{{ remainingCount }}</p>
              <p class="text-[10px] font-bold uppercase tracking-wide text-fun-pink/70">Nel paniere</p>
            </div>
          </div>
        </div>

        <div class="app-card flex flex-col p-4 lg:min-h-0 lg:flex-1 lg:overflow-hidden">
          <div class="flex shrink-0 items-center justify-between gap-2">
            <div>
              <p class="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-400">
                Storico
              </p>
              <h2 class="font-display text-lg font-bold text-brand-700">Ultime estrazioni</h2>
            </div>
            <span class="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-700">
              {{ drawnNames.length }}
            </span>
          </div>
          <div v-if="history.length" class="mt-2 max-h-56 space-y-1.5 overflow-y-auto pr-1 lg:max-h-none lg:min-h-0 lg:flex-1">
            <div
              v-for="(name, index) in history"
              :key="`${name}-${index}`"
              class="flex items-center gap-2 rounded-xl bg-brand-50/70 px-2.5 py-1.5"
            >
              <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[10px] font-black text-brand-500">
                {{ drawnNames.length - index }}
              </span>
              <span class="truncate text-sm font-bold text-slate-700">{{ name }}</span>
            </div>
          </div>
          <p v-else class="mt-2 text-sm text-slate-400">Nessuna estrazione ancora.</p>
        </div>

        <div class="app-card flex flex-col p-4 lg:min-h-0 lg:flex-1 lg:overflow-hidden">
          <div class="flex shrink-0 items-center justify-between gap-2">
            <div>
              <p class="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-400">
                Elenco
              </p>
              <h2 class="font-display text-lg font-bold text-brand-700">Alunni</h2>
            </div>
            <span class="text-xl" aria-hidden="true">📋</span>
          </div>
          <div class="mt-2 max-h-64 space-y-1 overflow-y-auto pr-1 lg:max-h-none lg:min-h-0 lg:flex-1">
            <div
              v-for="student in students"
              :key="student"
              class="flex items-center gap-2 rounded-xl px-2 py-1.5 transition"
              :class="
                config.mode === 'exclusion' && drawnSet.has(student)
                  ? 'bg-slate-100 text-slate-400'
                  : 'bg-brand-50/60 text-slate-700'
              "
            >
              <span
                class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-black"
                :class="
                  config.mode === 'exclusion' && drawnSet.has(student)
                    ? 'bg-slate-200 text-slate-400'
                    : 'bg-white text-brand-500'
                "
              >
                {{ config.mode === 'exclusion' && drawnSet.has(student) ? '✓' : '•' }}
              </span>
              <span
                class="min-w-0 flex-1 truncate text-sm font-semibold"
                :class="{ 'line-through': config.mode === 'exclusion' && drawnSet.has(student) }"
              >
                {{ student }}
              </span>
              <span
                v-if="config.mode === 'all' && drawCount(student)"
                class="rounded-full bg-white px-1.5 py-0.5 text-[10px] font-black text-brand-500"
              >
                ×{{ drawCount(student) }}
              </span>
            </div>
          </div>
        </div>
      </aside>
    </div>

    <ConfigPanel
      :open="showConfig"
      title="Configura estrazione nomi"
      max-width="max-w-2xl"
      @close="showConfig = false"
    >
      <div class="space-y-5">
        <label class="block text-sm font-bold text-slate-600">
          Classe di cui estrarre i nomi
          <select v-model="config.classId" class="fun-input mt-1">
            <option v-for="classroom in classes" :key="classroom.id" :value="classroom.id">
              {{ classroom.name }} ({{ classroom.students.length }} alunni)
            </option>
          </select>
        </label>

        <div>
          <p class="text-sm font-bold text-slate-600">Paniere</p>
          <div class="mt-2 grid gap-2 sm:grid-cols-2">
            <button
              v-for="mode in NAME_PICKER_MODES"
              :key="mode.value"
              type="button"
              class="rounded-2xl border-2 p-3 text-left transition"
              :class="
                config.mode === mode.value
                  ? 'border-brand-500 bg-brand-50 shadow-sm'
                  : 'border-brand-100 bg-white hover:border-brand-300'
              "
              @click="config.mode = mode.value"
            >
              <p class="font-display font-bold text-brand-700">
                {{ mode.emoji }} {{ mode.label }}
              </p>
              <p class="mt-1 text-xs font-semibold text-slate-500">{{ mode.description }}</p>
            </button>
          </div>
        </div>

        <div>
          <p class="text-sm font-bold text-slate-600">Animazione</p>
          <div class="mt-2 grid gap-2 sm:grid-cols-3">
            <button
              v-for="animation in NAME_PICKER_ANIMATIONS"
              :key="animation.value"
              type="button"
              class="rounded-2xl border-2 p-3 text-left transition"
              :class="
                config.animation === animation.value
                  ? 'border-brand-500 bg-brand-50 shadow-sm'
                  : 'border-brand-100 bg-white hover:border-brand-300'
              "
              @click="config.animation = animation.value"
            >
              <p class="text-2xl" aria-hidden="true">{{ animation.emoji }}</p>
              <p class="mt-1 font-display text-sm font-bold text-brand-700">{{ animation.label }}</p>
              <p class="mt-1 text-xs font-semibold text-slate-500">{{ animation.description }}</p>
            </button>
          </div>
        </div>

        <div class="flex items-center justify-between gap-3 rounded-2xl bg-brand-50 p-3">
          <div>
            <p class="font-display font-bold text-brand-700">Suono alla rivelazione</p>
            <p class="text-xs font-semibold text-slate-500">
              Riproduce la campanella quando esce un nome.
            </p>
          </div>
          <SoundToggle v-model="config.sound" />
        </div>
      </div>
    </ConfigPanel>
  </section>
</template>
