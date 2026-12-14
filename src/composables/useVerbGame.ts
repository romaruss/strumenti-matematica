import { computed, ref } from 'vue'
import { usePersistentState } from '@/composables/usePersistentState'
import { useQuizDuel } from '@/composables/useQuizDuel'
import {
  buildVerbOptions,
  buildVerbQuestions,
  createDefaultVerbConfig,
  shuffleVerbQuestions,
  type VerbGameConfig,
  type VerbQuestion,
} from '@/utils/generateVerb'

interface UseVerbGameOptions<T extends VerbGameConfig> {
  createConfig?: () => T
  validateConfig?: (config: T) => string | null
}

export function useVerbGame<T extends VerbGameConfig = VerbGameConfig>(
  storageKey: string,
  options: UseVerbGameOptions<T> = {},
) {
  const defaultConfig = options.createConfig
    ? options.createConfig()
    : (createDefaultVerbConfig() as T)
  const config = usePersistentState<T>(storageKey, defaultConfig)
  if (typeof config.value.challenge !== 'boolean') {
    config.value.challenge = false
  }
  if (typeof config.value.differentOrder !== 'boolean') {
    config.value.differentOrder = false
  }
  const showConfig = ref(false)
  const configError = ref('')
  const duel = computed(() => config.value.challenge === true)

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
  } = useQuizDuel<VerbQuestion>({
    getDuration: () => config.value.gameTimer,
    getSoundEnabled: () => config.value.enableSound,
    getPlayerCount: () => (config.value.challenge === true ? 2 : 1),
    getDifferentOrder: () => config.value.differentOrder,
  })

  const resultRows = computed(() =>
    questions.value.map((question) => ({
      prompt: question.prompt,
      answer: question.correctAnswer,
    })),
  )

  function toggleConfig() {
    showConfig.value = !showConfig.value
  }

  function startGame() {
    const validationError = options.validateConfig?.(config.value)
    if (validationError) {
      configError.value = validationError
      showConfig.value = true
      return
    }

    const available = buildVerbQuestions(config.value)
    if (!available.length) {
      configError.value =
        'Seleziona almeno un modo, un tempo, una persona e una coniugazione.'
      showConfig.value = true
      return
    }

    configError.value = ''
    const selected = shuffleVerbQuestions(available).slice(0, config.value.questionCount)
    const prepared = selected.map((question) => ({
      ...question,
      options: buildVerbOptions(question, available),
    }))
    start(prepared)
  }

  function stopGame() {
    stop()
  }

  function restartGame() {
    startGame()
  }

  return {
    config,
    showConfig,
    duel,
    configError,
    questions,
    started,
    finished,
    players,
    activePlayers,
    resultRows,
    startGame,
    stopGame,
    restartGame,
    toggleConfig,
    submitAnswer,
    continuePlayer,
  }
}
