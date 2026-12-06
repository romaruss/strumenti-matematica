import { computed, reactive, ref, type Ref } from 'vue'
import { useGameTimer } from '@/composables/useGameTimer'
import { useSound } from '@/composables/useSound'
import {
  calculateAnswerScore,
  createAnswerFeedback,
  type AnswerFeedbackState,
} from '@/utils/gameScore'

export interface QuizPlayerState<Q> {
  id: number
  index: number
  current: Q | null
  progressArray: string[]
  score: number
  correctCount: number
  answeredCount: number
  feedback: AnswerFeedbackState | null
  finished: boolean
  remaining: number
  progress: number
}

export interface QuizDuelOptions {
  getDuration: () => number
  getSoundEnabled: () => boolean
  getPlayerCount: () => number
}

export function useQuizDuel<Q>(options: QuizDuelOptions) {
  const questions = ref<Q[]>([]) as Ref<Q[]>
  const started = ref(false)
  const finished = ref(false)
  const players = reactive<QuizPlayerState<Q>[]>([
    createPlayer(0),
    createPlayer(1),
  ]) as QuizPlayerState<Q>[]
  const activePlayers = computed(() =>
    players.slice(0, Math.min(2, Math.max(1, options.getPlayerCount()))),
  )

  const sound = useSound()
  const timers = [createTimer(0), createTimer(1)]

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
    }
  }

  function createTimer(id: number) {
    return useGameTimer({
      onTimeout: () => handleTimeout(id),
      onTick: (progressValue, remainingValue) => {
        const player = players[id]
        player.progress = progressValue
        player.remaining = remainingValue
      },
    })
  }

  function resetPlayer(player: QuizPlayerState<Q>, questionCount: number) {
    player.index = 0
    player.current = null
    player.progressArray = Array(questionCount).fill('pending')
    player.score = 0
    player.correctCount = 0
    player.answeredCount = 0
    player.feedback = null
    player.finished = false
    player.remaining = options.getDuration()
    player.progress = 100
  }

  function start(questionList: Q[]) {
    questions.value = questionList
    started.value = true
    finished.value = false
    timers.forEach((timer) => timer.stop())

    for (const player of players) {
      resetPlayer(player, questionList.length)
    }

    for (const player of activePlayers.value) {
      beginPlayer(player.id)
    }
  }

  function beginPlayer(playerId: number) {
    if (!started.value) return
    const player = players[playerId]
    player.current = questions.value[player.index] ?? null

    if (!player.current) {
      finishPlayer(playerId)
      return
    }

    player.progressArray[player.index] = 'active'
    player.remaining = options.getDuration()
    player.progress = 100
    if (options.getSoundEnabled()) sound.play()
    timers[playerId].start(options.getDuration())
  }

  function advancePlayer(playerId: number) {
    const player = players[playerId]
    player.index += 1
    if (player.index >= questions.value.length) {
      finishPlayer(playerId)
      return
    }
    beginPlayer(playerId)
  }

  function finishPlayer(playerId: number) {
    timers[playerId].stop()
    const player = players[playerId]
    player.current = null
    player.finished = true

    if (activePlayers.value.every((activePlayer) => activePlayer.finished)) {
      started.value = false
      finished.value = true
    }
  }

  function handleTimeout(playerId: number) {
    const player = players[playerId]
    if (!started.value || player.finished || player.feedback) return
    if (player.index < player.progressArray.length) {
      player.progressArray[player.index] = 'incomplete'
    }
    player.answeredCount += 1
    advancePlayer(playerId)
  }

  function submitAnswer(playerId: number, correct: boolean) {
    const player = players[playerId]
    if (!started.value || player.finished || player.feedback) return

    timers[playerId].stop()
    player.score += calculateAnswerScore(correct, player.remaining, options.getDuration())
    player.correctCount += correct ? 1 : 0
    player.answeredCount += 1
    if (player.index < player.progressArray.length) {
      player.progressArray[player.index] = correct ? 'correct' : 'incorrect'
    }
    player.feedback = createAnswerFeedback(correct)
  }

  function continuePlayer(playerId: number) {
    const player = players[playerId]
    if (!player.feedback) return
    player.feedback = null
    advancePlayer(playerId)
  }

  function stop() {
    started.value = false
    finished.value = false
    timers.forEach((timer) => timer.stop())
    for (const player of players) {
      resetPlayer(player, questions.value.length)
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
  }
}
