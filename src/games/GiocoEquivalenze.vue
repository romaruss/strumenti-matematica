<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import GameLayout from '@/components/game/GameLayout.vue';
import GameControls from '@/components/game/GameControls.vue';
import GamePlayerPanel from '@/components/game/GamePlayerPanel.vue';
import GameResultsOverlay from '@/components/game/GameResultsOverlay.vue';
import GameScoreSummary from '@/components/game/GameScoreSummary.vue';
import ResultsTable from '@/components/game/ResultsTable.vue';
import EquivalenzaQuestion from '@/components/game/EquivalenzaQuestion.vue';
import EquivalenzeConfigFields from '@/components/game/EquivalenzeConfigFields.vue';
import ConfigPanel from '@/components/ui/ConfigPanel.vue';
import GameButton from '@/components/ui/GameButton.vue';
import { useGameFocus } from '@/composables/useGameFocus';
import { usePersistentState } from '@/composables/usePersistentState';
import { useQuizDuel } from '@/composables/useQuizDuel';
import {
  EQUIVALENZA_FAMILIES,
  generateEquivalenze,
  type EquivalenzaQuestion as EquivalenzaQuestionType,
} from '@/utils/generateEquivalenza';
import { createTimeoutFeedback } from '@/utils/gameScore';
import { DEFAULT_EQUIVALENZE_CONFIG, type EquivalenzeConfig } from '@/utils/gameConfig';

const defaultConfig = (): EquivalenzeConfig => ({
  ...DEFAULT_EQUIVALENZE_CONFIG,
  families: { ...DEFAULT_EQUIVALENZE_CONFIG.families },
});

const config = usePersistentState<EquivalenzeConfig>('equivalenze-config', defaultConfig());

if (!config.value.families || typeof config.value.families !== 'object') {
  config.value.families = { ...DEFAULT_EQUIVALENZE_CONFIG.families };
}
for (const family of EQUIVALENZA_FAMILIES) {
  if (typeof config.value.families[family.id] !== 'boolean') {
    config.value.families[family.id] = true;
  }
}
if (typeof config.value.includeSubmultiples !== 'boolean') config.value.includeSubmultiples = true;
if (typeof config.value.allowComma !== 'boolean') config.value.allowComma = false;
if (typeof config.value.showScale !== 'boolean') config.value.showScale = true;
if (typeof config.value.interactiveMode !== 'boolean') config.value.interactiveMode = false;
if (typeof config.value.tableMode !== 'boolean') config.value.tableMode = false;
if (typeof config.value.enableSound !== 'boolean') config.value.enableSound = false;
if (typeof config.value.questionsCount !== 'number') config.value.questionsCount = 10;
if (typeof config.value.gameTimer !== 'number') config.value.gameTimer = 20;
if (typeof config.value.timerEnabled !== 'boolean') config.value.timerEnabled = true;
if (typeof config.value.digitalAnswer !== 'boolean') config.value.digitalAnswer = false;
if (typeof config.value.challenge !== 'boolean') config.value.challenge = false;
if (typeof config.value.differentOrder !== 'boolean') config.value.differentOrder = false;

if (!config.value.showScale) {
  config.value.interactiveMode = false;
  config.value.tableMode = false;
}
if (config.value.challenge) config.value.digitalAnswer = true;

watch(
  () => config.value.challenge,
  (challenge) => {
    if (challenge) config.value.digitalAnswer = true;
  },
);

watch(
  () => config.value.showScale,
  (showScale) => {
    if (showScale) return;
    config.value.interactiveMode = false;
    config.value.tableMode = false;
  },
);

const showConfig = ref(false);
const showResults = ref(false);
const duel = computed(() => config.value.challenge === true);
const { setFocused } = useGameFocus();

const {
  questions,
  started,
  finished,
  players,
  activePlayers,
  start,
  stop,
  submitAnswer,
  continuePlayer,
  skipCurrent,
} = useQuizDuel<EquivalenzaQuestionType>({
  getDuration: () => config.value.gameTimer,
  getSoundEnabled: () => config.value.enableSound,
  getPlayerCount: () => (config.value.challenge === true ? 2 : 1),
  getTimerEnabled: () => config.value.timerEnabled,
  getDifferentOrder: () => config.value.differentOrder,
  getTimeoutFeedback: (question) => {
    if (!config.value.timerEnabled) return null;
    return {
      ...createTimeoutFeedback(),
      correctAnswer: question.correctAnswer,
    };
  },
});

const columns = [
  { key: 'equivalenza', label: 'Equivalenza' },
  { key: 'answer', label: 'Risposta' },
];

const resultRows = computed(() =>
  questions.value.map((question) => ({
    equivalenza: question.prompt,
    answer: question.correctAnswer,
  })),
);

watch(finished, (value) => {
  showResults.value = value;
});

watch(
  [started, showResults],
  ([playing, results]) => {
    setFocused(playing || results);
  },
  { immediate: true },
);

function toggleConfig() {
  showConfig.value = !showConfig.value;
}

function startGame() {
  const anyFamily = EQUIVALENZA_FAMILIES.some((family) => config.value.families[family.id]);
  if (!anyFamily) {
    showConfig.value = true;
    return;
  }

  showResults.value = false;
  const selected = generateEquivalenze(config.value.questionsCount, {
    families: config.value.families,
    includeSubmultiples: config.value.includeSubmultiples,
    allowComma: config.value.allowComma,
    tableMode: config.value.showScale && config.value.tableMode,
  });
  start(selected);
}

function submit(playerId: number, correct: boolean) {
  const player = players[playerId];
  if (!player.current || !started.value || player.feedback) return;
  submitAnswer(playerId, correct, player.current.correctAnswer);
}

function stopGame() {
  showResults.value = false;
  stop();
}

function restartGame() {
  startGame();
}

function nextQuestion() {
  skipCurrent();
}
</script>

<template>
  <GameLayout
    title="Equivalenze"
    emoji="📏"
    subtitle="Converti misure con la scala, la virgola e la tabella"
  >
    <template #actions>
      <GameButton variant="secondary" :disabled="started" @click="toggleConfig">
        ⚙️ Configurazione
      </GameButton>
    </template>

    <template #config>
      <ConfigPanel
        :open="showConfig"
        title="Configurazione equivalenze"
        max-width="max-w-2xl"
        @close="toggleConfig"
      >
        <EquivalenzeConfigFields v-model="config" />
      </ConfigPanel>
    </template>

    <div class="grid h-full min-h-0 gap-2" :class="duel ? 'lg:grid-cols-2' : ''">
      <GamePlayerPanel
        v-for="player in activePlayers"
        :key="player.id"
        :player="player"
        :label="duel ? `Giocatore ${player.id + 1}` : 'Giocatore'"
        :duel="duel"
        :show-timer="config.timerEnabled"
        timer-variant="green"
        shape="square"
        @continue="continuePlayer(player.id)"
      >
        <EquivalenzaQuestion
          v-if="player.current"
          :question="player.current"
          :config="config"
          :duel="duel"
          :disabled="!!player.feedback"
          @submit="submit(player.id, $event)"
        />
        <div v-else-if="player.finished" class="text-xl font-bold text-brand-700">
          ✅ Equivalenze completate!
        </div>
        <div v-else class="text-lg text-slate-500">
          Premi <strong>Inizia</strong> per cominciare! 🚀
        </div>
      </GamePlayerPanel>
    </div>

    <template #controls>
      <GameControls
        :started="started"
        :finished="finished"
        @start="startGame"
        @stop="stopGame"
        @restart="restartGame"
      >
        <GameButton
          v-if="started && !config.timerEnabled"
          variant="warning"
          size="lg"
          @click="nextQuestion"
        >
          ➡️ Prossima
        </GameButton>
        <GameButton v-if="finished" variant="secondary" size="lg" @click="showResults = true">
          📊 Risultati
        </GameButton>
      </GameControls>
    </template>

    <template #results>
      <GameResultsOverlay
        :open="showResults"
        title="Risultati equivalenze"
        @close="showResults = false"
      >
        <GameScoreSummary :players="activePlayers" :duel="duel" />
        <ResultsTable title="Risposte corrette" :columns="columns" :rows="resultRows" />
      </GameResultsOverlay>
    </template>
  </GameLayout>
</template>
