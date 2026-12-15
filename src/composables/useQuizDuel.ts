import { computed, reactive, ref, watch, type Ref } from 'vue';
import { useGameTimer } from '@/composables/useGameTimer';
import { useSound } from '@/composables/useSound';
import { useTournamentResultReporter } from '@/composables/useTournamentResultReporter';
import {
  calculateAnswerScore,
  createAnswerFeedback,
  type AnswerFeedbackState,
} from '@/utils/gameScore';

export interface QuizPlayerState<Q> {
  id: number;
  index: number;
  current: Q | null;
  progressArray: string[];
  score: number;
  correctCount: number;
  answeredCount: number;
  feedback: AnswerFeedbackState | null;
  finished: boolean;
  remaining: number;
  progress: number;
}

export interface QuizDuelOptions<Q> {
  getDuration: () => number;
  getSoundEnabled: () => boolean;
  getPlayerCount: () => number;
  getTimerEnabled?: () => boolean;
  getDifferentOrder?: () => boolean;
  getTimeoutFeedback?: (question: Q) => AnswerFeedbackState | null | undefined;
}

export function useQuizDuel<Q>(options: QuizDuelOptions<Q>) {
  const questions = ref<Q[]>([]) as Ref<Q[]>;
  const started = ref(false);
  const finished = ref(false);
  const players = reactive<QuizPlayerState<Q>[]>([
    createPlayer(0),
    createPlayer(1),
  ]) as QuizPlayerState<Q>[];
  const activePlayers = computed(() =>
    players.slice(0, Math.min(2, Math.max(1, options.getPlayerCount()))),
  );
  const playerQuestions: Q[][] = [[], []];

  const sound = useSound();
  const timers = [createTimer(0), createTimer(1)];
  const tournamentReporter = useTournamentResultReporter();

  watch(finished, (value) => {
    if (!value || !tournamentReporter.active.value) return;
    if (options.getPlayerCount() >= 2) {
      tournamentReporter.reportDuel(players[0].score, players[1].score);
    } else {
      tournamentReporter.reportTurn(players[0].score);
    }
  });

  function createPlayer(id: number): QuizPlayerState<Q> {
    return {
      id,
      index: 0,
      current: null,
      progressArray: [],
      score: 0,
      correctCount: 0,
      answeredCount: 0,
      feedback: null,
      finished: false,
      remaining: 0,
      progress: 100,
    };
  }

  function createTimer(id: number) {
    return useGameTimer({
      onTimeout: () => handleTimeout(id),
      onTick: (progressValue, remainingValue) => {
        const player = players[id];
        player.progress = progressValue;
        player.remaining = remainingValue;
      },
    });
  }

  function timerEnabled() {
    return options.getTimerEnabled?.() !== false;
  }

  function resetPlayer(player: QuizPlayerState<Q>, questionCount: number) {
    player.index = 0;
    player.current = null;
    player.progressArray = Array(questionCount).fill('pending');
    player.score = 0;
    player.correctCount = 0;
    player.answeredCount = 0;
    player.feedback = null;
    player.finished = false;
    player.remaining = timerEnabled() ? options.getDuration() : 0;
    player.progress = 100;
  }

  function shuffledOrder(length: number): number[] {
    const order = Array.from({ length }, (_, index) => index);
    for (let index = order.length - 1; index > 0; index -= 1) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      [order[index], order[randomIndex]] = [order[randomIndex], order[index]];
    }
    return order;
  }

  function sameOrder(first: number[], second: number[]): boolean {
    return first.length === second.length && first.every((value, index) => value === second[index]);
  }

  function preparePlayerQuestions(questionList: Q[]) {
    const differentOrder = options.getPlayerCount() >= 2 && options.getDifferentOrder?.() === true;
    let firstOrder: number[] | null = null;

    for (const player of players) {
      if (!differentOrder || questionList.length < 2) {
        playerQuestions[player.id] = questionList;
        continue;
      }

      const order = shuffledOrder(questionList.length);
      if (firstOrder && sameOrder(order, firstOrder)) {
        const first = order[0];
        order[0] = order[1];
        order[1] = first;
      }
      if (!firstOrder) firstOrder = order;
      playerQuestions[player.id] = order.map((questionIndex) => questionList[questionIndex]);
    }
  }

  function start(questionList: Q[]) {
    questions.value = questionList;
    started.value = true;
    finished.value = false;
    timers.forEach((timer) => timer.stop());
    preparePlayerQuestions(questionList);

    for (const player of players) {
      resetPlayer(player, questionList.length);
    }

    for (const player of activePlayers.value) {
      beginPlayer(player.id);
    }
  }

  function beginPlayer(playerId: number) {
    if (!started.value) return;
    const player = players[playerId];
    player.current = playerQuestions[playerId][player.index] ?? null;

    if (!player.current) {
      finishPlayer(playerId);
      return;
    }

    player.progressArray[player.index] = 'active';
    player.remaining = timerEnabled() ? options.getDuration() : 0;
    player.progress = 100;
    if (options.getSoundEnabled()) sound.play();
    if (timerEnabled()) timers[playerId].start(options.getDuration());
  }

  function advancePlayer(playerId: number) {
    const player = players[playerId];
    player.index += 1;
    if (player.index >= playerQuestions[playerId].length) {
      finishPlayer(playerId);
      return;
    }
    beginPlayer(playerId);
  }

  function finishPlayer(playerId: number) {
    timers[playerId].stop();
    const player = players[playerId];
    player.current = null;
    player.finished = true;

    if (activePlayers.value.every((activePlayer) => activePlayer.finished)) {
      started.value = false;
      finished.value = true;
    }
  }

  function handleTimeout(playerId: number) {
    const player = players[playerId];
    if (!started.value || player.finished || player.feedback) return;
    if (player.index < player.progressArray.length) {
      player.progressArray[player.index] = 'incomplete';
    }
    player.answeredCount += 1;
    if (player.current && options.getTimeoutFeedback) {
      const feedback = options.getTimeoutFeedback(player.current);
      if (feedback) {
        player.feedback = feedback;
        return;
      }
    }
    advancePlayer(playerId);
  }

  function submitAnswer(
    playerId: number,
    correct: boolean,
    correctAnswer?: string | number | null,
  ) {
    const player = players[playerId];
    if (!started.value || player.finished || player.feedback) return;

    timers[playerId].stop();
    player.score += calculateAnswerScore(correct, player.remaining, options.getDuration());
    player.correctCount += correct ? 1 : 0;
    player.answeredCount += 1;
    if (player.index < player.progressArray.length) {
      player.progressArray[player.index] = correct ? 'correct' : 'incorrect';
    }
    const feedback = createAnswerFeedback(correct);
    if (!correct && correctAnswer !== undefined && correctAnswer !== null) {
      feedback.correctAnswer = String(correctAnswer);
    }
    player.feedback = feedback;
  }

  function skipCurrent() {
    for (const player of activePlayers.value) {
      if (!started.value || player.finished || player.feedback) continue;
      if (player.index < player.progressArray.length) {
        player.progressArray[player.index] = 'incomplete';
      }
      player.answeredCount += 1;
      advancePlayer(player.id);
    }
  }

  function continuePlayer(playerId: number) {
    const player = players[playerId];
    if (!player.feedback) return;
    player.feedback = null;
    advancePlayer(playerId);
  }

  function stop() {
    started.value = false;
    finished.value = false;
    timers.forEach((timer) => timer.stop());
    for (const player of players) {
      resetPlayer(player, questions.value.length);
    }
  }

  return {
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
  };
}
