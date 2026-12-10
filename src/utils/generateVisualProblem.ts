import { mulberry32 } from '@/lib/shuffle'
import {
  VISUAL_THEMES,
  getVisualIcon,
  isFeminineIcon,
  type VisualTheme,
  type VisualThemeDefinition,
} from '@/config/visualIcons'

export type VisualArchetype = 'unitary' | 'subset' | 'difference' | 'grid' | 'fraction'

export type ArchetypeFilter = 'mixed' | 'unitary' | 'difference' | 'grid' | 'systems'

export type VisualScene =
  | {
      kind: 'boxes'
      boxes: VisualBoxData[]
      operator?: string
    }
  | {
      kind: 'grid'
      rows: number
      cols: number
      icon: string
    }
  | {
      kind: 'fraction'
      total: number
      shaded: number
      icon: string
      columns: number
    }

export interface VisualBoxData {
  label: string
  icon: string
  count: number | null
  caption?: string
  value?: string
  unknown?: boolean
  accent?: boolean
}

export interface VisualProblem {
  id: string
  archetype: VisualArchetype
  theme: VisualTheme
  grade: number
  icon: string
  iconLabel: string
  iconPlural: string
  question: string
  answer: string
  solution: string
  scene: VisualScene
}

export interface GenerateVisualProblemOptions {
  grade: number
  archetype: ArchetypeFilter
  theme: VisualTheme | 'mixed'
  seed: number
  index?: number
}

export interface VisualGeneratorConfig {
  grade: number
  archetype: ArchetypeFilter
  theme: VisualTheme | 'mixed'
  count: number
  seed: number
}

interface GradeRule {
  archetypes: VisualArchetype[]
  unitRange: [number, number]
  multiplierRange: [number, number]
  subsetGroupSizeRange: [number, number]
  subsetMaxTotal: number
  differenceSmallRange: [number, number]
  differenceGapRange: [number, number]
  gridOptions: [number, number][]
  fractionTotals: number[]
  percentTotals: number[]
  moneyChance: number
  moneyUnitCentsRange: [number, number]
}

const GRADE_RULES: Record<number, GradeRule> = {
  1: {
    archetypes: ['unitary'],
    unitRange: [2, 5],
    multiplierRange: [2, 4],
    subsetGroupSizeRange: [2, 4],
    subsetMaxTotal: 20,
    differenceSmallRange: [2, 8],
    differenceGapRange: [1, 5],
    gridOptions: [],
    fractionTotals: [],
    percentTotals: [],
    moneyChance: 0,
    moneyUnitCentsRange: [100, 500],
  },
  2: {
    archetypes: ['unitary', 'subset'],
    unitRange: [2, 8],
    multiplierRange: [2, 8],
    subsetGroupSizeRange: [2, 6],
    subsetMaxTotal: 24,
    differenceSmallRange: [5, 25],
    differenceGapRange: [2, 10],
    gridOptions: [],
    fractionTotals: [],
    percentTotals: [],
    moneyChance: 0,
    moneyUnitCentsRange: [50, 500],
  },
  3: {
    archetypes: ['unitary', 'subset', 'difference', 'grid'],
    unitRange: [3, 10],
    multiplierRange: [2, 9],
    subsetGroupSizeRange: [2, 8],
    subsetMaxTotal: 30,
    differenceSmallRange: [8, 35],
    differenceGapRange: [3, 18],
    gridOptions: [[3, 3]],
    fractionTotals: [],
    percentTotals: [],
    moneyChance: 0.25,
    moneyUnitCentsRange: [50, 500],
  },
  4: {
    archetypes: ['unitary', 'subset', 'difference', 'grid', 'fraction'],
    unitRange: [4, 12],
    multiplierRange: [2, 10],
    subsetGroupSizeRange: [2, 9],
    subsetMaxTotal: 36,
    differenceSmallRange: [12, 80],
    differenceGapRange: [4, 35],
    gridOptions: [
      [3, 4],
      [4, 4],
    ],
    fractionTotals: [4, 5, 6, 8, 10, 12],
    percentTotals: [],
    moneyChance: 0.35,
    moneyUnitCentsRange: [75, 800],
  },
  5: {
    archetypes: ['unitary', 'subset', 'difference', 'grid', 'fraction'],
    unitRange: [5, 15],
    multiplierRange: [2, 12],
    subsetGroupSizeRange: [2, 10],
    subsetMaxTotal: 48,
    differenceSmallRange: [20, 150],
    differenceGapRange: [5, 60],
    gridOptions: [
      [4, 5],
      [5, 5],
    ],
    fractionTotals: [4, 5, 6, 8, 10, 12, 20],
    percentTotals: [4, 5, 10, 20],
    moneyChance: 0.4,
    moneyUnitCentsRange: [125, 999],
  },
}

export const ARCHETYPE_FILTER_OPTIONS: { value: ArchetypeFilter; label: string }[] = [
  { value: 'mixed', label: 'Misto' },
  { value: 'unitary', label: 'Valore unitario' },
  { value: 'difference', label: 'Differenza tra gruppi' },
  { value: 'grid', label: 'Griglie e righe' },
  { value: 'systems', label: 'Sistemi misti' },
]

export const ARCHETYPE_LABELS: Record<VisualArchetype, string> = {
  unitary: 'Valore unitario',
  subset: 'Divisione in gruppi',
  difference: 'Differenza',
  grid: 'Griglia',
  fraction: 'Frazioni',
}

export function gradeRule(grade: number): GradeRule {
  return GRADE_RULES[Math.max(1, Math.min(5, grade))] ?? GRADE_RULES[1]
}

export function availableArchetypes(grade: number): VisualArchetype[] {
  return [...gradeRule(grade).archetypes]
}

export function availableFilters(grade: number): ArchetypeFilter[] {
  const archetypes = availableArchetypes(grade)
  const filters: ArchetypeFilter[] = ['mixed', 'unitary']
  if (archetypes.includes('difference')) filters.push('difference')
  if (archetypes.includes('grid')) filters.push('grid')
  if (archetypes.includes('subset') || archetypes.includes('fraction')) filters.push('systems')
  return filters
}

export function normalizeFilter(filter: ArchetypeFilter, grade: number): ArchetypeFilter {
  return availableFilters(grade).includes(filter) ? filter : 'mixed'
}

function randomInt(random: () => number, min: number, max: number): number {
  return Math.floor(random() * (max - min + 1)) + min
}

function pick<T>(random: () => number, items: T[]): T {
  return items[Math.floor(random() * items.length)] ?? items[0]
}

function quantityQuestion(iconName: string, plural: string): string {
  return `${isFeminineIcon(iconName) ? 'Quante' : 'Quanti'} ${plural}`
}

function chooseTheme(random: () => number, theme: VisualTheme | 'mixed'): VisualTheme {
  if (theme !== 'mixed') return theme
  const themes = Object.keys(VISUAL_THEMES) as VisualTheme[]
  return pick(random, themes)
}

function chooseArchetype(
  random: () => number,
  filter: ArchetypeFilter,
  grade: number,
): VisualArchetype {
  const rule = gradeRule(grade)
  if (filter === 'mixed') return pick(random, rule.archetypes)
  if (filter === 'unitary') return 'unitary'
  if (filter === 'difference') return 'difference'
  if (filter === 'grid') return 'grid'
  const systems = rule.archetypes.filter(
    (archetype) => archetype === 'subset' || archetype === 'fraction',
  )
  return pick(random, systems.length ? systems : ['subset'])
}

export function formatMoney(cents: number): string {
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
  }).format(cents / 100)
}

function buildUnitary(
  random: () => number,
  rule: GradeRule,
  definition: VisualThemeDefinition,
  iconName: string,
  id: string,
  grade: number,
  theme: VisualTheme,
): VisualProblem {
  const icon = getVisualIcon(iconName)
  const unit = randomInt(random, ...rule.unitRange)
  const multiplier = randomInt(random, ...rule.multiplierRange)

  if (rule.moneyChance > 0 && random() < rule.moneyChance) {
    const minCents = rule.moneyUnitCentsRange[0]
    const maxCents = rule.moneyUnitCentsRange[1]
    const cents = randomInt(random, Math.ceil(minCents / 5), Math.floor(maxCents / 5)) * 5
    const price = formatMoney(cents)
    const total = formatMoney(cents * multiplier)
    const plural = icon.plural
    return {
      id,
      archetype: 'unitary',
      theme,
      grade,
      icon: iconName,
      iconLabel: icon.label,
      iconPlural: plural,
      question: `Ogni ${icon.label} costa ${price}. Quanto costano ${multiplier} ${plural}?`,
      answer: total,
      solution: `${price} × ${multiplier} = ${total}`,
      scene: {
        kind: 'boxes',
        operator: '×',
        boxes: [
          {
            label: `1 ${icon.label}`,
            icon: iconName,
            count: 1,
            caption: price,
            value: price,
          },
          {
            label: `${multiplier} ${plural}`,
            icon: iconName,
            count: multiplier,
            caption: 'prezzo totale',
            unknown: true,
          },
        ],
      },
    }
  }

  const total = unit * multiplier
  return {
    id,
    archetype: 'unitary',
    theme,
    grade,
    icon: iconName,
    iconLabel: icon.label,
    iconPlural: icon.plural,
    question: `Ogni ${definition.containerSingular} contiene ${unit} ${icon.plural}. ${quantityQuestion(iconName, icon.plural)} ci sono in ${multiplier} ${definition.containerPlural}?`,
    answer: String(total),
    solution: `${unit} × ${multiplier} = ${total}`,
    scene: {
      kind: 'boxes',
      operator: '×',
      boxes: [
        {
          label: `1 ${definition.containerSingular}`,
          icon: iconName,
          count: unit,
          caption: `${unit} ${icon.plural}`,
        },
        {
          label: `${multiplier} ${definition.containerPlural}`,
          icon: iconName,
          count: null,
          caption: 'totale?',
          unknown: true,
          accent: true,
        },
      ],
    },
  }
}

function buildSubset(
  random: () => number,
  rule: GradeRule,
  iconName: string,
  id: string,
  grade: number,
  theme: VisualTheme,
): VisualProblem {
  const icon = getVisualIcon(iconName)
  const groupSize = randomInt(random, ...rule.subsetGroupSizeRange)
  const maxGroups = Math.max(2, Math.min(10, Math.floor(rule.subsetMaxTotal / groupSize)))
  const groupCount = randomInt(random, 2, maxGroups)
  const total = groupSize * groupCount
  const askGroups = random() < 0.5

  if (askGroups) {
    return {
      id,
      archetype: 'subset',
      theme,
      grade,
      icon: iconName,
      iconLabel: icon.label,
      iconPlural: icon.plural,
      question: `Con ${total} ${icon.plural} si formano gruppi uguali. Ogni gruppo contiene ${groupSize} ${icon.plural}. Quanti gruppi ci sono?`,
      answer: String(groupCount),
      solution: `${total} : ${groupSize} = ${groupCount}`,
      scene: {
        kind: 'boxes',
        operator: '÷',
        boxes: [
          {
            label: 'In tutto',
            icon: iconName,
            count: total,
            caption: `${total} ${icon.plural}`,
          },
          {
            label: '1 gruppo',
            icon: iconName,
            count: groupSize,
            caption: `${groupSize} ${icon.plural}`,
            accent: true,
          },
        ],
      },
    }
  }

  return {
    id,
    archetype: 'subset',
    theme,
    grade,
    icon: iconName,
    iconLabel: icon.label,
    iconPlural: icon.plural,
    question: `Con ${total} ${icon.plural} si formano ${groupCount} gruppi uguali. ${quantityQuestion(iconName, icon.plural)} ci sono in ogni gruppo?`,
    answer: String(groupSize),
    solution: `${total} : ${groupCount} = ${groupSize}`,
    scene: {
      kind: 'boxes',
      operator: '÷',
      boxes: [
        {
          label: 'In tutto',
          icon: iconName,
          count: total,
          caption: `${total} ${icon.plural}`,
        },
        {
          label: `${groupCount} gruppi`,
          icon: iconName,
          count: null,
          caption: 'in ogni gruppo?',
          unknown: true,
          accent: true,
        },
      ],
    },
  }
}

function buildDifference(
  random: () => number,
  rule: GradeRule,
  definition: VisualThemeDefinition,
  iconName: string,
  id: string,
  grade: number,
  theme: VisualTheme,
): VisualProblem {
  const icon = getVisualIcon(iconName)
  const small = randomInt(random, ...rule.differenceSmallRange)
  const gap = randomInt(random, ...rule.differenceGapRange)
  const big = small + gap
  const askMore = random() < 0.5
  const ownerA = definition.ownerA
  const ownerB = definition.ownerB

  return {
    id,
    archetype: 'difference',
    theme,
    grade,
    icon: iconName,
    iconLabel: icon.label,
    iconPlural: icon.plural,
    question: askMore
      ? `${ownerA} ha ${big} ${icon.plural}, mentre ${ownerB} ne ha ${small}. ${quantityQuestion(iconName, icon.plural)} ha in più ${ownerA}?`
      : `${ownerA} ha ${big} ${icon.plural}, mentre ${ownerB} ne ha ${small}. ${quantityQuestion(iconName, icon.plural)} ha in meno ${ownerB}?`,
    answer: String(gap),
    solution: `${big} - ${small} = ${gap}`,
    scene: {
      kind: 'boxes',
      operator: '−',
      boxes: [
        {
          label: ownerA,
          icon: iconName,
          count: big,
          caption: `${big} ${icon.plural}`,
          accent: true,
        },
        {
          label: ownerB,
          icon: iconName,
          count: small,
          caption: `${small} ${icon.plural}`,
        },
      ],
    },
  }
}

function buildGrid(
  random: () => number,
  rule: GradeRule,
  definition: VisualThemeDefinition,
  iconName: string,
  id: string,
  grade: number,
  theme: VisualTheme,
): VisualProblem {
  const icon = getVisualIcon(iconName)
  const [rows, cols] = pick(random, rule.gridOptions)
  const total = rows * cols

  return {
    id,
    archetype: 'grid',
    theme,
    grade,
    icon: iconName,
    iconLabel: icon.label,
    iconPlural: icon.plural,
    question: `${definition.place.charAt(0).toUpperCase()}${definition.place.slice(1)} ci sono ${rows} file da ${cols} ${icon.plural}. ${quantityQuestion(iconName, icon.plural)} ci sono in tutto?`,
    answer: String(total),
    solution: `${rows} × ${cols} = ${total}`,
    scene: {
      kind: 'grid',
      rows,
      cols,
      icon: iconName,
    },
  }
}

function buildFraction(
  random: () => number,
  rule: GradeRule,
  definition: VisualThemeDefinition,
  iconName: string,
  id: string,
  grade: number,
  theme: VisualTheme,
): VisualProblem {
  const icon = getVisualIcon(iconName)
  const total = pick(random, rule.fractionTotals)
  const shaded = randomInt(random, 1, total - 1)
  const shadedLabel = shaded === 1 ? icon.label : icon.plural
  const itemLabel = shaded === 1 ? 'elemento' : 'elementi'
  const shadedVerb = shaded === 1 ? 'ha' : 'hanno'
  const usePercent = grade >= 5 && rule.percentTotals.includes(total) && random() < 0.5
  const columns = total <= 5 ? total : total <= 8 ? 4 : total <= 10 ? 5 : total <= 12 ? 4 : 5
  const scene: VisualScene = {
    kind: 'fraction',
    total,
    shaded,
    icon: iconName,
    columns,
  }

  if (usePercent) {
    const percent = Math.round((shaded / total) * 100)
    return {
      id,
      archetype: 'fraction',
      theme,
      grade,
      icon: iconName,
      iconLabel: icon.label,
      iconPlural: icon.plural,
      question: `${definition.place.charAt(0).toUpperCase()}${definition.place.slice(1)} ${shaded} ${shadedLabel} su ${total} ${shadedVerb} il colore evidenziato. Quale percentuale del gruppo è evidenziata?`,
      answer: `${percent}%`,
      solution: `${shaded} ${itemLabel} su ${total} = ${percent}%`,
      scene,
    }
  }

  return {
    id,
    archetype: 'fraction',
    theme,
    grade,
    icon: iconName,
    iconLabel: icon.label,
    iconPlural: icon.plural,
    question: `${definition.place.charAt(0).toUpperCase()}${definition.place.slice(1)} ${shaded} ${shadedLabel} su ${total} ${shadedVerb} il colore evidenziato. Quale frazione del gruppo è evidenziata?`,
    answer: `${shaded}/${total}`,
    solution: `${shaded} ${itemLabel} su ${total}: ${shaded}/${total}`,
    scene,
  }
}

export function generateVisualProblem(options: GenerateVisualProblemOptions): VisualProblem {
  const grade = Math.max(1, Math.min(5, Math.round(options.grade)))
  const rule = gradeRule(grade)
  const filter = normalizeFilter(options.archetype, grade)
  const random = mulberry32(options.seed)
  const theme = chooseTheme(random, options.theme)
  const definition = VISUAL_THEMES[theme]
  const iconName = pick(random, definition.iconNames)
  const archetype = chooseArchetype(random, filter, grade)
  const id = `visual-${options.seed.toString(36)}-${options.index ?? 0}`

  if (archetype === 'unitary') {
    return buildUnitary(random, rule, definition, iconName, id, grade, theme)
  }
  if (archetype === 'subset') {
    return buildSubset(random, rule, iconName, id, grade, theme)
  }
  if (archetype === 'difference') {
    return buildDifference(random, rule, definition, iconName, id, grade, theme)
  }
  if (archetype === 'grid') {
    return buildGrid(random, rule, definition, iconName, id, grade, theme)
  }
  return buildFraction(random, rule, definition, iconName, id, grade, theme)
}

export function generateVisualProblems(config: VisualGeneratorConfig): VisualProblem[] {
  const random = mulberry32(config.seed)
  const count = Math.max(1, Math.min(18, Math.round(config.count)))
  return Array.from({ length: count }, (_, index) =>
    generateVisualProblem({
      grade: config.grade,
      archetype: config.archetype,
      theme: config.theme,
      seed: Math.floor(random() * 2 ** 32),
      index,
    }),
  )
}

export function randomVisualSeed(): number {
  return Math.floor(Math.random() * 2 ** 32)
}
