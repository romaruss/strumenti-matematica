export type VerbMode = 'indicativo' | 'congiuntivo' | 'condizionale' | 'imperativo'
export type VerbConjugation = 'are' | 'ere' | 'ire' | 'ire-isc'
export type VerbConjugationGroup = 'are' | 'ere' | 'ire'
export type VerbGuessField = 'mode' | 'tense' | 'person' | 'conjugation'
export type PersonIndex = 0 | 1 | 2 | 3 | 4 | 5

type SimpleTenseId =
  | 'indicativo-presente'
  | 'indicativo-imperfetto'
  | 'indicativo-passato-remoto'
  | 'indicativo-futuro-semplice'
  | 'congiuntivo-presente'
  | 'congiuntivo-imperfetto'
  | 'condizionale-presente'
  | 'imperativo-presente'

type CompoundTenseId =
  | 'indicativo-passato-prossimo'
  | 'indicativo-trapassato-prossimo'
  | 'indicativo-trapassato-remoto'
  | 'indicativo-futuro-anteriore'
  | 'congiuntivo-passato'
  | 'congiuntivo-trapassato'
  | 'condizionale-passato'
  | 'imperativo-passato'

export type VerbTenseId = SimpleTenseId | CompoundTenseId

export interface VerbPerson {
  id: PersonIndex
  label: string
  shortLabel: string
  pronoun: string
}

export const VERB_MODES: { id: VerbMode; label: string }[] = [
  { id: 'indicativo', label: 'Indicativo' },
  { id: 'congiuntivo', label: 'Congiuntivo' },
  { id: 'condizionale', label: 'Condizionale' },
  { id: 'imperativo', label: 'Imperativo' },
]

export const VERB_MODE_LABELS: Record<VerbMode, string> = {
  indicativo: 'Indicativo',
  congiuntivo: 'Congiuntivo',
  condizionale: 'Condizionale',
  imperativo: 'Imperativo',
}

export const VERB_CONJUGATIONS: { id: VerbConjugation; label: string }[] = [
  { id: 'are', label: '1ª coniugazione (-are)' },
  { id: 'ere', label: '2ª coniugazione (-ere)' },
  { id: 'ire', label: '3ª coniugazione (-ire)' },
  { id: 'ire-isc', label: '3ª coniugazione tipo -isc (finire)' },
]

export const VERB_CONJUGATION_GROUPS: { id: VerbConjugationGroup; label: string }[] = [
  { id: 'are', label: '1ª coniugazione (-are)' },
  { id: 'ere', label: '2ª coniugazione (-ere)' },
  { id: 'ire', label: '3ª coniugazione (-ire)' },
]

export const VERB_GUESS_FIELDS: { id: VerbGuessField; label: string }[] = [
  { id: 'mode', label: 'Modo' },
  { id: 'tense', label: 'Tempo' },
  { id: 'person', label: 'Persona' },
  { id: 'conjugation', label: 'Coniugazione' },
]

export const VERB_PERSONS: VerbPerson[] = [
  { id: 0, label: '1ª persona singolare', shortLabel: '1ª singolare', pronoun: 'io' },
  { id: 1, label: '2ª persona singolare', shortLabel: '2ª singolare', pronoun: 'tu' },
  { id: 2, label: '3ª persona singolare', shortLabel: '3ª singolare', pronoun: 'lui/lei' },
  { id: 3, label: '1ª persona plurale', shortLabel: '1ª plurale', pronoun: 'noi' },
  { id: 4, label: '2ª persona plurale', shortLabel: '2ª plurale', pronoun: 'voi' },
  { id: 5, label: '3ª persona plurale', shortLabel: '3ª plurale', pronoun: 'loro' },
]

export interface VerbGameConfig {
  modes: VerbMode[]
  simpleTenses: boolean
  compoundTenses: boolean
  persons: PersonIndex[]
  conjugations: VerbConjugation[]
  questionCount: number
  gameTimer: number
  enableSound: boolean
  challenge: boolean
  differentOrder: boolean
}

export interface VerbGuessConfig extends VerbGameConfig {
  guessFields: VerbGuessField[]
}

export interface VerbQuestion {
  verb: string
  conjugation: VerbConjugation
  mode: VerbMode
  modeLabel: string
  tense: VerbTenseId
  tenseLabel: string
  person: PersonIndex
  personLabel: string
  prompt: string
  correctAnswer: string
  options: string[]
}

interface SimpleVerbTense {
  id: SimpleTenseId
  label: string
  mode: VerbMode
  compound: false
}

interface CompoundVerbTense {
  id: CompoundTenseId
  label: string
  mode: VerbMode
  compound: true
  auxTense: SimpleTenseId
}

type VerbTense = SimpleVerbTense | CompoundVerbTense

const VERB_TENSES: VerbTense[] = [
  { id: 'indicativo-presente', label: 'Presente', mode: 'indicativo', compound: false },
  { id: 'indicativo-imperfetto', label: 'Imperfetto', mode: 'indicativo', compound: false },
  {
    id: 'indicativo-passato-remoto',
    label: 'Passato remoto',
    mode: 'indicativo',
    compound: false,
  },
  {
    id: 'indicativo-futuro-semplice',
    label: 'Futuro semplice',
    mode: 'indicativo',
    compound: false,
  },
  {
    id: 'indicativo-passato-prossimo',
    label: 'Passato prossimo',
    mode: 'indicativo',
    compound: true,
    auxTense: 'indicativo-presente',
  },
  {
    id: 'indicativo-trapassato-prossimo',
    label: 'Trapassato prossimo',
    mode: 'indicativo',
    compound: true,
    auxTense: 'indicativo-imperfetto',
  },
  {
    id: 'indicativo-trapassato-remoto',
    label: 'Trapassato remoto',
    mode: 'indicativo',
    compound: true,
    auxTense: 'indicativo-passato-remoto',
  },
  {
    id: 'indicativo-futuro-anteriore',
    label: 'Futuro anteriore',
    mode: 'indicativo',
    compound: true,
    auxTense: 'indicativo-futuro-semplice',
  },
  { id: 'congiuntivo-presente', label: 'Presente', mode: 'congiuntivo', compound: false },
  { id: 'congiuntivo-imperfetto', label: 'Imperfetto', mode: 'congiuntivo', compound: false },
  {
    id: 'congiuntivo-passato',
    label: 'Passato',
    mode: 'congiuntivo',
    compound: true,
    auxTense: 'congiuntivo-presente',
  },
  {
    id: 'congiuntivo-trapassato',
    label: 'Trapassato',
    mode: 'congiuntivo',
    compound: true,
    auxTense: 'congiuntivo-imperfetto',
  },
  { id: 'condizionale-presente', label: 'Presente', mode: 'condizionale', compound: false },
  {
    id: 'condizionale-passato',
    label: 'Passato',
    mode: 'condizionale',
    compound: true,
    auxTense: 'condizionale-presente',
  },
  { id: 'imperativo-presente', label: 'Presente', mode: 'imperativo', compound: false },
  {
    id: 'imperativo-passato',
    label: 'Passato',
    mode: 'imperativo',
    compound: true,
    auxTense: 'imperativo-presente',
  },
]

const ARE_ENDINGS: Record<SimpleTenseId, string[]> = {
  'indicativo-presente': ['o', 'i', 'a', 'iamo', 'ate', 'ano'],
  'indicativo-imperfetto': ['avo', 'avi', 'ava', 'avamo', 'avate', 'avano'],
  'indicativo-passato-remoto': ['ai', 'asti', 'ò', 'ammo', 'aste', 'arono'],
  'indicativo-futuro-semplice': ['erò', 'erai', 'erà', 'eremo', 'erete', 'eranno'],
  'congiuntivo-presente': ['i', 'i', 'i', 'iamo', 'iate', 'ino'],
  'congiuntivo-imperfetto': ['assi', 'assi', 'asse', 'assimo', 'aste', 'assero'],
  'condizionale-presente': ['erei', 'eresti', 'erebbe', 'eremmo', 'ereste', 'erebbero'],
  'imperativo-presente': ['', 'a', '', 'iamo', 'ate', 'ino'],
}

const ERE_ENDINGS: Record<SimpleTenseId, string[]> = {
  'indicativo-presente': ['o', 'i', 'e', 'iamo', 'ete', 'ono'],
  'indicativo-imperfetto': ['evo', 'evi', 'eva', 'evamo', 'evate', 'evano'],
  'indicativo-passato-remoto': ['ei', 'esti', 'é', 'emmo', 'este', 'erono'],
  'indicativo-futuro-semplice': ['erò', 'erai', 'erà', 'eremo', 'erete', 'eranno'],
  'congiuntivo-presente': ['a', 'a', 'a', 'iamo', 'iate', 'ano'],
  'congiuntivo-imperfetto': ['essi', 'essi', 'esse', 'essimo', 'este', 'essero'],
  'condizionale-presente': ['erei', 'eresti', 'erebbe', 'eremmo', 'ereste', 'erebbero'],
  'imperativo-presente': ['', 'i', '', 'iamo', 'ete', 'ano'],
}

const IRE_ENDINGS: Record<SimpleTenseId, string[]> = {
  'indicativo-presente': ['o', 'i', 'e', 'iamo', 'ite', 'ono'],
  'indicativo-imperfetto': ['ivo', 'ivi', 'iva', 'ivamo', 'ivate', 'ivano'],
  'indicativo-passato-remoto': ['ii', 'isti', 'ì', 'immo', 'iste', 'irono'],
  'indicativo-futuro-semplice': ['irò', 'irai', 'irà', 'iremo', 'irete', 'iranno'],
  'congiuntivo-presente': ['a', 'a', 'a', 'iamo', 'iate', 'ano'],
  'congiuntivo-imperfetto': ['issi', 'issi', 'isse', 'issimo', 'iste', 'issero'],
  'condizionale-presente': ['irei', 'iresti', 'irebbe', 'iremmo', 'ireste', 'irebbero'],
  'imperativo-presente': ['', 'i', '', 'iamo', 'ite', 'ano'],
}

const ISC_ENDINGS: Record<SimpleTenseId, string[]> = {
  ...IRE_ENDINGS,
  'indicativo-presente': ['isco', 'isci', 'isce', 'iamo', 'ite', 'iscono'],
  'congiuntivo-presente': ['isca', 'isca', 'isca', 'iamo', 'iate', 'iscano'],
  'imperativo-presente': ['', 'isci', '', 'iamo', 'ite', 'iscano'],
}

const ENDINGS: Record<VerbConjugation, Record<SimpleTenseId, string[]>> = {
  are: ARE_ENDINGS,
  ere: ERE_ENDINGS,
  ire: IRE_ENDINGS,
  'ire-isc': ISC_ENDINGS,
}

const AUX_AVERE: Record<SimpleTenseId, string[]> = {
  'indicativo-presente': ['ho', 'hai', 'ha', 'abbiamo', 'avete', 'hanno'],
  'indicativo-imperfetto': ['avevo', 'avevi', 'aveva', 'avevamo', 'avevate', 'avevano'],
  'indicativo-passato-remoto': ['ebbi', 'avesti', 'ebbe', 'avemmo', 'aveste', 'ebbero'],
  'indicativo-futuro-semplice': ['avrò', 'avrai', 'avrà', 'avremo', 'avrete', 'avranno'],
  'congiuntivo-presente': ['abbia', 'abbia', 'abbia', 'abbiamo', 'abbiate', 'abbiano'],
  'congiuntivo-imperfetto': ['avessi', 'avessi', 'avesse', 'avessimo', 'aveste', 'avessero'],
  'condizionale-presente': ['avrei', 'avresti', 'avrebbe', 'avremmo', 'avreste', 'avrebbero'],
  'imperativo-presente': ['', 'abbi', '', 'abbiamo', 'abbiate', 'abbiano'],
}

interface VerbEntry {
  infinitive: string
  conjugation: VerbConjugation
  stem: string
  participle: string
}

function regularVerb(infinitive: string, conjugation: VerbConjugation): VerbEntry {
  const stem = infinitive.slice(0, -3)
  const suffix = conjugation === 'are' ? 'ato' : conjugation === 'ere' ? 'uto' : 'ito'
  return { infinitive, conjugation, stem, participle: `${stem}${suffix}` }
}

const VERBS: VerbEntry[] = [
  ...['amare', 'mangiare', 'studiare', 'giocare', 'cantare', 'ballare', 'lavorare', 'comprare'].map(
    (verb) => regularVerb(verb, 'are'),
  ),
  ...['credere', 'vendere', 'ricevere', 'temere', 'ripetere', 'battere', 'cedere'].map((verb) =>
    regularVerb(verb, 'ere'),
  ),
  ...['dormire', 'sentire', 'seguire', 'servire', 'digerire'].map((verb) =>
    regularVerb(verb, 'ire'),
  ),
  ...['finire', 'capire', 'pulire', 'spedire', 'preferire', 'costruire', 'guarire', 'tossire'].map(
    (verb) => regularVerb(verb, 'ire-isc'),
  ),
]

export function createDefaultVerbConfig(): VerbGameConfig {
  return {
    modes: ['indicativo', 'congiuntivo', 'condizionale', 'imperativo'],
    simpleTenses: true,
    compoundTenses: true,
    persons: [0, 1, 2, 3, 4, 5],
    conjugations: ['are', 'ere', 'ire', 'ire-isc'],
    questionCount: 10,
    gameTimer: 15,
    enableSound: false,
    challenge: false,
    differentOrder: false,
  }
}

export function createDefaultVerbGuessConfig(): VerbGuessConfig {
  return {
    ...createDefaultVerbConfig(),
    guessFields: ['mode', 'tense', 'person', 'conjugation'],
  }
}

export function verbConjugationGroup(conjugation: VerbConjugation): VerbConjugationGroup {
  if (conjugation === 'are' || conjugation === 'ere') return conjugation
  return 'ire'
}

function conjugateSimple(verb: VerbEntry, tenseId: SimpleTenseId, person: PersonIndex): string {
  const ending = ENDINGS[verb.conjugation][tenseId][person]
  if (!ending) return ''
  return `${verb.stem}${ending}`
}

function conjugateVerb(verb: VerbEntry, tense: VerbTense, person: PersonIndex): string {
  if (!tense.compound) return conjugateSimple(verb, tense.id, person)

  const auxiliary = AUX_AVERE[tense.auxTense][person]
  if (!auxiliary) return ''
  return `${auxiliary} ${verb.participle}`
}

export function buildVerbQuestions(config: VerbGameConfig): VerbQuestion[] {
  const verbs = VERBS.filter((verb) => config.conjugations.includes(verb.conjugation))
  const modes = new Set(config.modes)
  const persons = new Set(config.persons)
  const tenses = VERB_TENSES.filter(
    (tense) =>
      modes.has(tense.mode) &&
      (tense.compound ? config.compoundTenses : config.simpleTenses),
  )

  if (!verbs.length || !tenses.length || !persons.size) return []

  const questions: VerbQuestion[] = []
  for (const verb of verbs) {
    for (const tense of tenses) {
      for (const person of VERB_PERSONS) {
        if (!persons.has(person.id)) continue
        if (tense.mode === 'imperativo' && (person.id === 0 || person.id === 2)) continue

        const correctAnswer = conjugateVerb(verb, tense, person.id)
        if (!correctAnswer) continue

        questions.push({
          verb: verb.infinitive,
          conjugation: verb.conjugation,
          mode: tense.mode,
          modeLabel: VERB_MODE_LABELS[tense.mode],
          tense: tense.id,
          tenseLabel: tense.label,
          person: person.id,
          personLabel: person.label,
          prompt: `${verb.infinitive} · ${VERB_MODE_LABELS[tense.mode]} ${tense.label.toLowerCase()} · ${person.label}`,
          correctAnswer,
          options: [],
        })
      }
    }
  }

  return questions
}

export interface VerbGuessOptions {
  modes: { value: VerbMode; label: string }[]
  tenses: { value: VerbTenseId; label: string }[]
  persons: { value: PersonIndex; label: string }[]
  conjugations: { value: VerbConjugationGroup; label: string }[]
}

export function buildAllVerbGuessOptions(): VerbGuessOptions {
  return {
    modes: VERB_MODES.map((mode) => ({ value: mode.id, label: mode.label })),
    tenses: VERB_TENSES.map((tense) => ({
      value: tense.id,
      label: `${VERB_MODE_LABELS[tense.mode]} ${tense.label.toLowerCase()}`,
    })),
    persons: VERB_PERSONS.map((person) => ({ value: person.id, label: person.label })),
    conjugations: VERB_CONJUGATION_GROUPS.map((group) => ({
      value: group.id,
      label: group.label,
    })),
  }
}

export function buildVerbGuessOptions(config: VerbGameConfig): VerbGuessOptions {
  const modes = new Set(config.modes)
  const persons = new Set(config.persons)
  const conjugationGroups = new Set(
    config.conjugations.map((conjugation) => verbConjugationGroup(conjugation)),
  )

  return {
    modes: VERB_MODES.filter((mode) => modes.has(mode.id)).map((mode) => ({
      value: mode.id,
      label: mode.label,
    })),
    tenses: VERB_TENSES.filter(
      (tense) =>
        modes.has(tense.mode) &&
        (tense.compound ? config.compoundTenses : config.simpleTenses),
    ).map((tense) => ({
      value: tense.id,
      label: `${VERB_MODE_LABELS[tense.mode]} ${tense.label.toLowerCase()}`,
    })),
    persons: VERB_PERSONS.filter((person) => persons.has(person.id)).map((person) => ({
      value: person.id,
      label: person.label,
    })),
    conjugations: VERB_CONJUGATION_GROUPS.filter((group) =>
      conjugationGroups.has(group.id),
    ).map((group) => ({
      value: group.id,
      label: group.label,
    })),
  }
}

function shuffle<T>(items: T[]): T[] {
  for (let index = items.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    ;[items[index], items[randomIndex]] = [items[randomIndex], items[index]]
  }
  return items
}

export function shuffleVerbQuestions(questions: VerbQuestion[]): VerbQuestion[] {
  return shuffle([...questions])
}

export function buildVerbOptions(
  question: VerbQuestion,
  allQuestions: VerbQuestion[],
): string[] {
  const options = new Set<string>([question.correctAnswer])

  function addFrom(source: VerbQuestion[]) {
    for (const candidate of shuffle([...source])) {
      if (options.size >= 4) return
      if (candidate.correctAnswer !== question.correctAnswer) {
        options.add(candidate.correctAnswer)
      }
    }
  }

  addFrom(
    allQuestions.filter(
      (candidate) =>
        candidate.verb === question.verb &&
        candidate.mode === question.mode &&
        candidate.tense === question.tense,
    ),
  )
  addFrom(allQuestions.filter((candidate) => candidate.verb === question.verb))
  addFrom(
    allQuestions.filter(
      (candidate) => candidate.mode === question.mode && candidate.tense === question.tense,
    ),
  )
  addFrom(allQuestions)

  return shuffle([...options])
}

export function normalizeVerbAnswer(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}
