<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import GameControls from '@/components/game/GameControls.vue'
import GameLayout from '@/components/game/GameLayout.vue'
import { useGameFocus } from '@/composables/useGameFocus'
import type { CatalogGameMeta } from '@/config/catalogGames'
import type { CatalogWordsearchContent } from '@/config/catalogContent'

const props = defineProps<{
  game: CatalogGameMeta
  content: CatalogWordsearchContent
}>()

interface Cell {
  row: number
  col: number
}

const directions = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
  [0, -1],
  [-1, 0],
  [-1, -1],
  [-1, 1],
]

const { setFocused } = useGameFocus()

const started = ref(false)
const finished = ref(false)
const grid = ref<string[][]>([])
const foundWords = ref<Set<string>>(new Set())
const foundCells = ref<Set<string>>(new Set())
const startCell = ref<Cell | null>(null)
const endCell = ref<Cell | null>(null)
const message = ref('Clicca la prima e l’ultima lettera di una parola.')

const totalWords = computed(() => props.content.words.length)
const foundCount = computed(() => foundWords.value.size)
const progress = computed(() =>
  totalWords.value === 0 ? 0 : Math.round((foundCount.value / totalWords.value) * 100),
)

const selectedCells = computed(() => {
  if (!startCell.value) return new Set<string>()
  if (!endCell.value) return new Set([cellKey(startCell.value)])
  const cells = lineCells(startCell.value, endCell.value)
  return new Set((cells ?? [startCell.value]).map(cellKey))
})

watch(started, (playing) => setFocused(playing), { immediate: true })

function cellKey(cell: Cell) {
  return `${cell.row}-${cell.col}`
}

function randomLetter() {
  return String.fromCharCode(65 + Math.floor(Math.random() * 26))
}

function placeWord(target: string[][], word: string) {
  const size = props.content.size
  const letters = word.toUpperCase()
  for (let attempt = 0; attempt < 2000; attempt += 1) {
    const [dr, dc] = directions[Math.floor(Math.random() * directions.length)]
    const row = Math.floor(Math.random() * size)
    const col = Math.floor(Math.random() * size)
    const endRow = row + dr * (letters.length - 1)
    const endCol = col + dc * (letters.length - 1)
    if (endRow < 0 || endRow >= size || endCol < 0 || endCol >= size) continue

    let fits = true
    for (let index = 0; index < letters.length; index += 1) {
      const current = target[row + dr * index]?.[col + dc * index]
      if (current && current !== letters[index]) {
        fits = false
        break
      }
    }
    if (!fits) continue

    for (let index = 0; index < letters.length; index += 1) {
      target[row + dr * index][col + dc * index] = letters[index]
    }
    return true
  }
  return false
}

function buildGrid() {
  const size = props.content.size
  const ordered = [...props.content.words].sort((a, b) => b.word.length - a.word.length)

  for (let attempt = 0; attempt < 30; attempt += 1) {
    const nextGrid = Array.from({ length: size }, () => Array<string>(size).fill(''))
    let placedAll = true
    for (const item of ordered) {
      if (!placeWord(nextGrid, item.word)) {
        placedAll = false
        break
      }
    }
    if (!placedAll) continue

    for (let row = 0; row < size; row += 1) {
      for (let col = 0; col < size; col += 1) {
        if (!nextGrid[row][col]) nextGrid[row][col] = randomLetter()
      }
    }
    return nextGrid
  }

  const fallback = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => randomLetter()),
  )
  ordered.forEach((item, index) => {
    const row = index % size
    const letters = item.word.toUpperCase()
    for (let col = 0; col < letters.length && col < size; col += 1) {
      fallback[row][col] = letters[col]
    }
  })
  return fallback
}

function startGame() {
  try {
    grid.value = buildGrid()
    foundWords.value = new Set()
    foundCells.value = new Set()
    startCell.value = null
    endCell.value = null
    started.value = true
    finished.value = false
    message.value = 'Clicca la prima e l’ultima lettera di una parola.'
  } catch {
    started.value = false
    message.value = 'Non è stato possibile creare la griglia. Riprova.'
  }
}

function stopGame() {
  started.value = false
  finished.value = false
  grid.value = []
  foundWords.value = new Set()
  foundCells.value = new Set()
  startCell.value = null
  endCell.value = null
  message.value = 'Clicca la prima e l’ultima lettera di una parola.'
}

function restartGame() {
  startGame()
}

function lineCells(from: Cell, to: Cell): Cell[] | null {
  const dr = to.row - from.row
  const dc = to.col - from.col
  if (dr === 0 && dc === 0) return [from]
  if (dr !== 0 && dc !== 0 && Math.abs(dr) !== Math.abs(dc)) return null

  const steps = Math.max(Math.abs(dr), Math.abs(dc))
  const stepRow = dr === 0 ? 0 : dr / Math.abs(dr)
  const stepCol = dc === 0 ? 0 : dc / Math.abs(dc)
  return Array.from({ length: steps + 1 }, (_, index) => ({
    row: from.row + stepRow * index,
    col: from.col + stepCol * index,
  }))
}

function pickCell(row: number, col: number) {
  if (!started.value) return

  if (!startCell.value || (startCell.value && endCell.value)) {
    startCell.value = { row, col }
    endCell.value = null
    message.value = 'Ora clicca l’ultima lettera della parola.'
    return
  }

  if (startCell.value.row === row && startCell.value.col === col) {
    startCell.value = null
    endCell.value = null
    message.value = 'Clicca la prima e l’ultima lettera di una parola.'
    return
  }

  endCell.value = { row, col }
  checkSelection()
}

function checkSelection() {
  if (!startCell.value || !endCell.value) return
  const cells = lineCells(startCell.value, endCell.value)
  if (!cells) {
    message.value = 'La parola deve essere in linea retta.'
    startCell.value = null
    endCell.value = null
    return
  }

  const word = cells.map((cell) => grid.value[cell.row][cell.col]).join('')
  const reversed = [...word].reverse().join('')
  const target = props.content.words.find(
    (item) => !foundWords.value.has(item.word) && (item.word === word || item.word === reversed),
  )

  if (!target) {
    message.value = 'Non è una parola della lista. Riprova.'
    startCell.value = null
    endCell.value = null
    return
  }

  foundWords.value = new Set([...foundWords.value, target.word])
  foundCells.value = new Set([...foundCells.value, ...cells.map(cellKey)])
  startCell.value = null
  endCell.value = null
  message.value = `Trovata: ${target.display} ${target.icon}`

  if (foundWords.value.size >= totalWords.value) {
    started.value = false
    finished.value = true
    message.value = 'Hai trovato tutte le parole!'
  }
}

function isFoundCell(row: number, col: number) {
  return foundCells.value.has(`${row}-${col}`)
}

function isSelectedCell(row: number, col: number) {
  return selectedCells.value.has(`${row}-${col}`)
}

function isFoundWord(word: string) {
  return foundWords.value.has(word)
}
</script>

<template>
  <GameLayout :title="game.title" :emoji="game.emoji" :subtitle="game.description">
    <template #actions>
      <span class="rounded-2xl bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700">
        {{ foundCount }} / {{ totalWords }} parole
      </span>
    </template>

    <div
      v-if="!started && !finished"
      class="flex h-full min-h-[18rem] flex-col items-center justify-center gap-4 text-center"
    >
      <span class="text-6xl" aria-hidden="true">🔤</span>
      <div>
        <p class="font-display text-2xl font-bold text-brand-700">Caccia alle parole</p>
        <p class="mt-1 text-slate-500">
          Trova le {{ totalWords }} parole inglesi nascoste nella griglia. Clicca la prima e
          l’ultima lettera: le parole possono essere in orizzontale, verticale o diagonale.
        </p>
      </div>
    </div>

    <div
      v-else-if="finished"
      class="flex h-full min-h-[18rem] flex-col items-center justify-center gap-4 text-center"
    >
      <span class="text-6xl" aria-hidden="true">🏆</span>
      <div>
        <p class="font-display text-3xl font-bold text-fun-green">Griglia completata!</p>
        <p class="mt-1 text-slate-500">Hai trovato tutte le {{ totalWords }} parole.</p>
      </div>
      <div class="flex flex-wrap justify-center gap-2">
        <span
          v-for="item in content.words"
          :key="item.word"
          class="rounded-full bg-fun-green/10 px-3 py-1 text-sm font-semibold text-fun-green"
        >
          {{ item.icon }} {{ item.display }}
        </span>
      </div>
    </div>

    <div v-else class="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <div class="flex flex-col items-center gap-3">
        <div class="w-full max-w-md">
          <div class="mb-1 flex items-center justify-between text-sm font-semibold text-slate-500">
            <span>{{ message }}</span>
            <span>{{ progress }}%</span>
          </div>
          <div class="h-3 overflow-hidden rounded-full bg-brand-100">
            <div
              class="h-full rounded-full bg-gradient-to-r from-fun-green to-fun-teal transition-all duration-300"
              :style="{ width: `${progress}%` }"
            />
          </div>
        </div>

        <div class="max-w-full overflow-x-auto rounded-3xl bg-brand-50 p-2 shadow-sm sm:p-3">
          <div
            class="grid gap-1"
            :style="{ gridTemplateColumns: `repeat(${content.size}, minmax(0, 1fr))` }"
          >
            <template v-for="(row, rowIndex) in grid" :key="`row-${rowIndex}`">
              <button
                v-for="(letter, colIndex) in row"
                :key="`${rowIndex}-${colIndex}`"
                type="button"
                class="flex h-7 w-7 items-center justify-center rounded-lg text-sm font-bold uppercase transition sm:h-8 sm:w-8 sm:text-base"
                :class="
                  isFoundCell(rowIndex, colIndex)
                    ? 'bg-fun-green/25 text-fun-green'
                    : isSelectedCell(rowIndex, colIndex)
                      ? 'bg-brand-300 text-brand-800 ring-2 ring-brand-500'
                      : 'bg-white text-slate-700 shadow-sm hover:bg-brand-100'
                "
                :aria-label="`Riga ${rowIndex + 1}, colonna ${colIndex + 1}: ${letter}`"
                @click="pickCell(rowIndex, colIndex)"
              >
                {{ letter }}
              </button>
            </template>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <div
          v-for="item in content.words"
          :key="item.word"
          class="flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm font-semibold"
          :class="
            isFoundWord(item.word)
              ? 'bg-fun-green/10 text-fun-green line-through'
              : 'bg-brand-50 text-slate-600'
          "
        >
          <span>{{ item.icon }}</span>
          <span>{{ item.display }}</span>
        </div>
      </div>
    </div>

    <template #controls>
      <GameControls
        :started="started"
        :finished="finished"
        @start="startGame"
        @stop="stopGame"
        @restart="restartGame"
      />
    </template>
  </GameLayout>
</template>
