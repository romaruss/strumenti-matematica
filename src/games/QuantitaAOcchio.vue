<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import GameLayout from '@/components/game/GameLayout.vue';
import GameControls from '@/components/game/GameControls.vue';
import GamePlayerPanel from '@/components/game/GamePlayerPanel.vue';
import GameResultsOverlay from '@/components/game/GameResultsOverlay.vue';
import GameScoreSummary from '@/components/game/GameScoreSummary.vue';
import ResultsTable from '@/components/game/ResultsTable.vue';
import QuantitaOcchioBoard from '@/components/game/QuantitaOcchioBoard.vue';
import QuantitaOcchioConfigFields from '@/components/game/QuantitaOcchioConfigFields.vue';
import ConfigPanel from '@/components/ui/ConfigPanel.vue';
import GameButton from '@/components/ui/GameButton.vue';
import { useGameFocus } from '@/composables/useGameFocus';
import { usePersistentState } from '@/composables/usePersistentState';
import { useQuizDuel } from '@/composables/useQuizDuel';
import { createTimeoutFeedback } from '@/utils/gameScore';
import {
  DEFAULT_QUANTITA_OCCHIO_CONFIG,
  QUANTITA_OCCHIO_MODES,
  QUANTITA_OCCHIO_OPTIONS,
  QUANTITA_OCCHIO_QUESTION_COUNTS,
  type QuantitaOcchioConfig,
} from '@/utils/gameConfig';

type QuantitaQuestion =
  | {
      kind: 'quantity';
      prompt: string;
      correctAnswer: string;
      target: number;
    }
  | {
      kind: 'operations';
      prompt: string;
      correctAnswer: string;
      first: number;
      second: number;
      operation: '+' | '-';
    };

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
if (!QUANTITA_OCCHIO_MODES.some((mode) => mode.value === config.value.mode)) {
  config.value.mode = DEFAULT_QUANTITA_OCCHIO_CONFIG.mode;
}
if (
  !QUANTITA_OCCHIO_QUESTION_COUNTS.includes(
    config.value.questionsCount as (typeof QUANTITA_OCCHIO_QUESTION_COUNTS)[number],
  )
) {
  config.value.questionsCount = DEFAULT_QUANTITA_OCCHIO_CONFIG.questionsCount;
}
if (typeof config.value.timerEnabled !== 'boolean') {
  config.value.timerEnabled = DEFAULT_QUANTITA_OCCHIO_CONFIG.timerEnabled;
}
if (typeof config.value.enableSound !== 'boolean') {
  config.value.enableSound = DEFAULT_QUANTITA_OCCHIO_CONFIG.enableSound;
}
if (typeof config.value.showSelectionCount !== 'boolean') {
  config.value.showSelectionCount = DEFAULT_QUANTITA_OCCHIO_CONFIG.showSelectionCount;
}
if (typeof config.value.gameTimer !== 'number' || !Number.isFinite(config.value.gameTimer)) {
  config.value.gameTimer = DEFAULT_QUANTITA_OCCHIO_CONFIG.gameTimer;
}
config.value.gameTimer = Math.min(60, Math.max(5, Math.round(config.value.gameTimer)));

const showConfig = ref(false);
const showResults = ref(false);
const stage = ref<1 | 2>(1);
const selectionCounts = ref({ first: 0, second: 0, total: 0 });
const board = ref<{ reset: () => void } | null>(null);
const gameMode = computed(() => config.value.mode !== 'free');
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
} = useQuizDuel<QuantitaQuestion>({
  getDuration: () => config.value.gameTimer,
  getSoundEnabled: () => config.value.enableSound,
  getPlayerCount: () => 1,
  getTimerEnabled: () => config.value.timerEnabled,
  getTimeoutFeedback: (question) => {
    if (!config.value.timerEnabled) return null;
    return {
      ...createTimeoutFeedback(),
      correctAnswer: question.correctAnswer,
    };
  },
});

const activeQuestion = computed(() => players[0].current);
const quantityQuestion = computed(() =>
  activeQuestion.value?.kind === 'quantity' ? activeQuestion.value : null,
);
const operationQuestion = computed(() =>
  activeQuestion.value?.kind === 'operations' ? activeQuestion.value : null,
);

const columns = [
  { key: 'prompt', label: 'Estrazione' },
  { key: 'answer', label: 'Risposta' },
];

const resultRows = computed(() =>
  questions.value.map((question) => ({
    prompt: question.prompt,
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

watch(
  () => config.value.mode,
  () => {
    if (started.value) return;
    showResults.value = false;
    stage.value = 1;
    selectionCounts.value = { first: 0, second: 0, total: 0 };
    stop();
  },
);

function toggleConfig() {
  showConfig.value = !showConfig.value;
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function buildQuestion(count: number, operation?: '+' | '-'): QuantitaQuestion {
  const total = Math.max(2, Math.floor(count));
  if (config.value.mode === 'quantity') {
    const target = randomInt(1, total);
    return {
      kind: 'quantity',
      prompt: `Seleziona ${target} pallini`,
      correctAnswer: String(target),
      target,
    };
  }

  const op = operation ?? (Math.random() < 0.5 ? '+' : '-');
  let first: number;
  let second: number;
  if (op === '+') {
    first = randomInt(1, total - 1);
    second = randomInt(1, total - first);
  } else {
    first = randomInt(2, total);
    second = randomInt(1, first - 1);
  }
  const result = op === '+' ? first + second : first - second;
  return {
    kind: 'operations',
    prompt: `${first} ${op} ${second}`,
    correctAnswer: `${first} ${op} ${second} = ${result}`,
    first,
    second,
    operation: op,
  };
}

function buildQuestions(): QuantitaQuestion[] {
  const minusFirst = Math.random() < 0.5;
  return Array.from({ length: config.value.questionsCount }, (_, index) => {
    if (config.value.mode !== 'operations') {
      return buildQuestion(config.value.dotCount);
    }
    const operation = (index + (minusFirst ? 1 : 0)) % 2 === 0 ? '+' : '-';
    return buildQuestion(config.value.dotCount, operation);
  });
}

function startGame() {
  if (!gameMode.value) return;
  showResults.value = false;
  stage.value = 1;
  selectionCounts.value = { first: 0, second: 0, total: 0 };
  start(buildQuestions());
}

function stopGame() {
  showResults.value = false;
  stage.value = 1;
  selectionCounts.value = { first: 0, second: 0, total: 0 };
  stop();
}

function restartGame() {
  startGame();
}

function resetSelection() {
  board.value?.reset();
}

function clearSelection() {
  stage.value = 1;
  selectionCounts.value = { first: 0, second: 0, total: 0 };
  board.value?.reset();
}

function onSelectionChange(counts: { first: number; second: number; total: number }) {
  selectionCounts.value = { ...counts };
}

function goToSecondSelection() {
  if (selectionCounts.value.first === 0) return;
  stage.value = 2;
}

function submitQuantity() {
  const player = players[0];
  const question = quantityQuestion.value;
  if (!question || !started.value || player.feedback || selectionCounts.value.first === 0) {
    return;
  }
  submitAnswer(0, selectionCounts.value.first === question.target, question.correctAnswer);
}

function submitOperations() {
  const player = players[0];
  const question = operationQuestion.value;
  if (!question || !started.value || player.feedback) return;
  if (selectionCounts.value.first === 0 || selectionCounts.value.second === 0) return;
  const correct =
    selectionCounts.value.first === question.first &&
    selectionCounts.value.second === question.second;
  submitAnswer(0, correct, question.correctAnswer);
}

function continueGame() {
  stage.value = 1;
  selectionCounts.value = { first: 0, second: 0, total: 0 };
  continuePlayer(0);
}
</script>

<template>
  <GameLayout
    class="quantita-game"
    title="Quantità a occhio"
    emoji="👀"
    subtitle="Osserva i pallini, conta e colora quelli che vuoi con un clic o un rettangolo"
    fit
  >
    <template #actions>
      <GameButton variant="secondary" :disabled="gameMode && started" @click="toggleConfig">
        ⚙️ Configurazione
      </GameButton>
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

    <template v-if="!gameMode">
      <div class="flex min-h-0 flex-1 flex-col gap-2">
        <QuantitaOcchioBoard
          ref="board"
          class="quantita-board"
          :count="config.dotCount"
          fill
          @selection-change="onSelectionChange"
        />

        <div
          class="quantita-free-footer flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5"
        >
          <GameButton variant="secondary" @click="resetSelection">
            ↺ Ripristina i colori
          </GameButton>
          <p
            v-if="config.showSelectionCount"
            class="rounded-full bg-brand-100 px-3 py-1 text-xs font-bold text-brand-700"
          >
            Pallini selezionati: {{ selectionCounts.first }}
          </p>
          <p class="text-xs text-slate-500 sm:text-sm">
            Trascina sul vuoto per selezionare o deselezionare un'area. Tocca un pallino, oppure
            trascina da un pallino all'altro, per cambiare colore.
          </p>
        </div>
      </div>
    </template>

    <template v-else>
      <GamePlayerPanel
        class="quantita-player"
        :player="players[0]"
        label="Giocatore"
        :duel="false"
        timer-variant="green"
        shape="dot"
        :show-timer="config.timerEnabled && (started || finished)"
        :show-progress="started || finished"
        fill
        @continue="continueGame"
      >
        <template v-if="quantityQuestion">
          <div class="quantita-question space-y-0.5">
            <p class="text-xs font-semibold uppercase tracking-wide text-slate-500 sm:text-sm">
              Seleziona la quantità indicata
            </p>
            <p class="quantita-prompt font-display text-5xl font-bold text-brand-700">
              {{ quantityQuestion.target }}
            </p>
            <p v-if="config.showSelectionCount" class="text-sm text-slate-500">
              Pallini selezionati: {{ selectionCounts.first }} /
              {{ quantityQuestion.target }}
            </p>
          </div>

          <QuantitaOcchioBoard
            :key="players[0].index"
            ref="board"
            class="quantita-board"
            :count="config.dotCount"
            :mode="config.mode"
            :stage="stage"
            :disabled="!started || !!players[0].feedback"
            fill
            @selection-change="onSelectionChange"
          />

          <div class="quantita-actions flex flex-wrap items-center justify-center gap-3">
            <GameButton
              variant="secondary"
              :disabled="selectionCounts.first === 0 || !!players[0].feedback"
              @click="clearSelection"
            >
              ↺ Azzera selezione
            </GameButton>
            <GameButton
              variant="primary"
              :disabled="selectionCounts.first === 0 || !!players[0].feedback"
              @click="submitQuantity"
            >
              Conferma quantità
            </GameButton>
          </div>
        </template>

        <template v-else-if="operationQuestion">
          <div class="quantita-question space-y-1 sm:space-y-2">
            <p class="text-xs font-semibold uppercase tracking-wide text-slate-500 sm:text-sm">
              Seleziona prima il primo numero, poi il secondo
            </p>
            <p class="quantita-prompt font-display text-4xl font-bold text-brand-700">
              {{ operationQuestion.first }} {{ operationQuestion.operation }}
              {{ operationQuestion.second }}
            </p>
            <div
              class="flex flex-wrap items-center justify-center gap-1.5 text-xs font-semibold sm:gap-2 sm:text-sm"
            >
              <span
                class="rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1"
                :class="
                  stage === 1 ? 'bg-fun-amber/25 text-slate-700' : 'bg-slate-100 text-slate-400'
                "
              >
                1° numero: {{ operationQuestion.first }}
              </span>
              <span
                class="rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1"
                :class="
                  stage === 2
                    ? 'bg-fun-purple/25 text-slate-700'
                    : 'bg-slate-100 text-slate-400'
                "
              >
                2° numero: {{ operationQuestion.second }}
              </span>
            </div>
            <p v-if="config.showSelectionCount" class="text-sm text-slate-500">
              Prima selezione: {{ selectionCounts.first }} / {{ operationQuestion.first }}
              <template v-if="stage === 2">
                · Seconda selezione: {{ selectionCounts.second }} /
                {{ operationQuestion.second }}
              </template>
            </p>
          </div>

          <QuantitaOcchioBoard
            :key="players[0].index"
            ref="board"
            class="quantita-board"
            :count="config.dotCount"
            :mode="config.mode"
            :stage="stage"
            :disabled="!started || !!players[0].feedback"
            fill
            @selection-change="onSelectionChange"
          />

          <div class="quantita-actions flex flex-wrap items-center justify-center gap-3">
            <template v-if="stage === 1">
              <GameButton
                variant="primary"
                :disabled="selectionCounts.first === 0 || !!players[0].feedback"
                @click="goToSecondSelection"
              >
                Conferma primo numero
              </GameButton>
            </template>
            <template v-else>
              <GameButton
                variant="secondary"
                :disabled="!!players[0].feedback"
                @click="clearSelection"
              >
                ↺ Rifai selezione
              </GameButton>
              <GameButton
                variant="primary"
                :disabled="
                  selectionCounts.first === 0 ||
                  selectionCounts.second === 0 ||
                  !!players[0].feedback
                "
                @click="submitOperations"
              >
                Conferma risposta
              </GameButton>
            </template>
          </div>
        </template>

        <div
          v-else-if="players[0].finished"
          class="quantita-message text-xl font-bold text-brand-700"
        >
          ✅ Estrazioni completate!
        </div>
        <div v-else class="quantita-message text-lg text-slate-500">
          Premi <strong>Inizia</strong> per cominciare! 🚀
        </div>
      </GamePlayerPanel>
    </template>

    <template #controls>
      <GameControls
        v-if="gameMode"
        :started="started"
        :finished="finished"
        @start="startGame"
        @stop="stopGame"
        @restart="restartGame"
      >
        <GameButton v-if="finished" variant="secondary" size="lg" @click="showResults = true">
          📊 Risultati
        </GameButton>
      </GameControls>
    </template>

    <template #results>
      <GameResultsOverlay
        v-if="gameMode"
        :open="showResults"
        title="Risultati quantità a occhio"
        @close="showResults = false"
      >
        <GameScoreSummary :players="activePlayers" :duel="false" />
        <ResultsTable title="Estrazioni e risposte" :columns="columns" :rows="resultRows" />
      </GameResultsOverlay>
    </template>
  </GameLayout>
</template>

<style>
.quantita-game .game-player-panel.quantita-player {
  overflow: hidden;
}

.quantita-game .quantita-question,
.quantita-game .quantita-actions,
.quantita-game .quantita-message {
  flex-shrink: 0;
}

@media (orientation: landscape) and (max-height: 560px) {
  .game-focus .quantita-game > header {
    display: none;
  }

  .quantita-game .game-player-panel.quantita-player {
    border-radius: 1rem;
    padding: 0.4rem 0.55rem;
  }

  .quantita-game .game-player-panel__header {
    margin-bottom: 0.15rem;
  }

  .quantita-game .game-player-panel__header p {
    font-size: 0.72rem;
  }

  .quantita-game .game-player-panel__content {
    display: grid;
    grid-template-columns: minmax(7.5rem, 0.8fr) minmax(0, 1.35fr);
    grid-template-rows: auto auto;
    grid-template-areas:
      'question board'
      'actions board';
    gap: 0.3rem 0.75rem;
    align-items: center;
  }

  .quantita-game .quantita-question {
    grid-area: question;
    align-self: end;
    justify-self: center;
    max-width: 100%;
  }

  .quantita-game .quantita-question > p {
    font-size: 0.68rem;
    line-height: 0.9rem;
  }

  .quantita-game .quantita-question .quantita-prompt {
    font-size: 1.75rem;
    line-height: 1.05;
  }

  .quantita-game .quantita-question > div {
    gap: 0.25rem;
  }

  .quantita-game .quantita-question > div > span {
    padding: 0.1rem 0.45rem;
    font-size: 0.65rem;
  }

  .quantita-game .quantita-actions {
    grid-area: actions;
    align-self: start;
    gap: 0.3rem;
  }

  .quantita-game .quantita-actions button {
    min-height: 0;
    border-radius: 0.75rem;
    padding: 0.35rem 0.65rem;
    font-size: 0.72rem;
    line-height: 1rem;
  }

  .quantita-game .quantita-board {
    grid-area: board;
    align-self: stretch;
    width: 100%;
    height: 100%;
    min-height: 0;
    padding: 0.35rem;
    border-radius: 1rem;
  }

  .quantita-game .quantita-message {
    grid-area: 1 / 1 / 3 / 3;
  }

  .quantita-game .game-player-panel__footer {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-top: 0.25rem;
  }

  .quantita-game .game-player-panel__footer > div:first-child {
    flex: 1;
    min-width: 0;
    gap: 0.25rem;
  }

  .quantita-game .game-player-panel__footer > div:first-child span:first-child {
    font-size: 0.8rem;
  }

  .quantita-game .game-player-panel__footer > div:first-child span:last-child {
    width: 2rem;
    font-size: 0.7rem;
  }

  .quantita-game .game-player-panel__footer > div:last-child {
    gap: 0.2rem;
  }

  .quantita-game .game-player-panel__footer .progress-mark {
    width: 0.7rem;
    height: 0.7rem;
  }
}
</style>
