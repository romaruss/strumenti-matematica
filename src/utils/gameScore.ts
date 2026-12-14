export interface AnswerFeedbackState {
  correct: boolean
  message: string
  illustration: string
  correctAnswer?: string
  timeout?: boolean
}

interface FeedbackEntry {
  message: string
  illustration: string
}

const CORRECT_FEEDBACK: FeedbackEntry[] = [
  { message: 'Bravissimo! Risposta perfetta!', illustration: '🎉🏆' },
  { message: 'Hai fatto centro! Sei un fulmine!', illustration: '🎯⚡' },
  { message: 'Wow! Il tuo cervello è in modalità turbo!', illustration: '🚀🌟' },
  { message: 'Esatto! Altro che calcolatrice!', illustration: '🧠✨' },
  { message: 'Grande! Risposta giusta al primo colpo!', illustration: '🦸‍♂️💥' },
  { message: 'Perfetto! Continua così!', illustration: '🐱🎈' },
  { message: 'Ottimo lavoro! Un altro punto per te!', illustration: '🤖✅' },
  { message: 'Fantastico! Sei una macchina da punti!', illustration: '🏎️💨' },
  { message: 'Colpo maestro! Risposta esatta!', illustration: '🥳🎊' },
  { message: 'Boom! Risposta giusta!', illustration: '🦖💫' },
]

const WRONG_FEEDBACK: FeedbackEntry[] = [
  { message: 'Ops! Non è quella giusta... ma sbagliando si impara!', illustration: '🙈🍌' },
  { message: 'Quasi! La prossima andrà meglio!', illustration: '🐧❄️' },
  { message: 'Fuochino! Riprova con la prossima domanda!', illustration: '🔥🎈' },
  { message: 'Errore simpatico! Il cervello stava facendo una pausa!', illustration: '☕🤖' },
  { message: 'Non ci siamo... ma il prossimo colpo sarà tuo!', illustration: '🎯🍀' },
  { message: 'Oops! Hai premuto il pulsante sbagliato?', illustration: '🐸☔' },
  { message: 'Capita! Anche i campioni sbagliano!', illustration: '🏅😅' },
  { message: 'Risposta strampalata! La prossima è quella buona!', illustration: '🦊🍂' },
  { message: 'Nooo! Ma non mollare!', illustration: '🐢💨' },
  { message: 'Errore! Ma niente panico: si continua!', illustration: '🚁🧩' },
]

const decks = {
  correct: [] as FeedbackEntry[],
  wrong: [] as FeedbackEntry[],
}

function shuffle<T>(items: T[]): T[] {
  for (let index = items.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    ;[items[index], items[randomIndex]] = [items[randomIndex], items[index]]
  }
  return items
}

function nextFeedback(correct: boolean): FeedbackEntry {
  const source = correct ? CORRECT_FEEDBACK : WRONG_FEEDBACK
  const deck = correct ? decks.correct : decks.wrong
  if (deck.length === 0) deck.push(...shuffle([...source]))
  return deck.pop() as FeedbackEntry
}

export function createAnswerFeedback(correct: boolean): AnswerFeedbackState {
  return { correct, ...nextFeedback(correct) }
}

export function createTimeoutFeedback(): AnswerFeedbackState {
  return {
    correct: false,
    timeout: true,
    message: 'Il tempo è scaduto! Guarda la risposta e poi continua.',
    illustration: '⏰⏳',
  }
}

export function calculateAnswerScore(
  correct: boolean,
  remaining: number,
  duration: number,
): number {
  if (!correct) return 0
  const safeDuration = Math.max(1, duration)
  const ratio = Math.min(1, Math.max(0, remaining / safeDuration))
  return 100 + Math.round(ratio * 50)
}
