<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import GameControls from '@/components/game/GameControls.vue'
import GameLayout from '@/components/game/GameLayout.vue'
import type { CatalogGameMeta } from '@/config/catalogGames'
import { useGameFocus } from '@/composables/useGameFocus'

defineProps<{ game: CatalogGameMeta }>()

type MelodyStatus = 'idle' | 'showing' | 'input' | 'won' | 'lost'

const pads = [
  { name: 'Rosso', color: '#ef4444', tone: 261.63 },
  { name: 'Blu', color: '#3b82f6', tone: 329.63 },
  { name: 'Verde', color: '#22c55e', tone: 392.0 },
  { name: 'Giallo', color: '#facc15', tone: 523.25 },
]

const { setFocused } = useGameFocus()

const status = ref<MelodyStatus>('idle')
const sequence = ref<number[]>([])
const inputIndex = ref(0)
const round = ref(1)
const activePad = ref<number | null>(null)
const message = ref('Premi Inizia e ascolta la sequenza.')
const timeouts: number[] = []

let audioContext: AudioContext | null = null

const playing = computed(() => status.value === 'showing' || status.value === 'input')
const finished = computed(() => status.value === 'won' || status.value === 'lost')

watch(playing, (active) => setFocused(active), { immediate: true })

onBeforeUnmount(() => {
  clearTimers()
  audioContext?.close()
  audioContext = null
})

function schedule(callback: () => void, delay: number) {
  const timeout = window.setTimeout(callback, delay)
  timeouts.push(timeout)
}

function clearTimers() {
  while (timeouts.length > 0) {
    window.clearTimeout(timeouts.pop())
  }
}

function ensureAudio() {
  if (audioContext) {
    void audioContext.resume()
    return
  }
  const AudioCtor =
    window.AudioContext ??
    (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioCtor) {
    message.value = 'Il tuo browser non supporta l’audio. Puoi comunque giocare con i colori.'
    return
  }
  audioContext = new AudioCtor()
}

function playTone(frequency: number) {
  if (!audioContext) return
  const oscillator = audioContext.createOscillator()
  const gain = audioContext.createGain()
  const now = audioContext.currentTime
  oscillator.type = 'sine'
  oscillator.frequency.value = frequency
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.22, now + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34)
  oscillator.connect(gain)
  gain.connect(audioContext.destination)
  oscillator.start(now)
  oscillator.stop(now + 0.36)
}

function randomPad() {
  return Math.floor(Math.random() * pads.length)
}

function startGame() {
  clearTimers()
  ensureAudio()
  sequence.value = [randomPad(), randomPad()]
  inputIndex.value = 0
  round.value = 1
  status.value = 'showing'
  playSequence()
}

function playSequence() {
  clearTimers()
  status.value = 'showing'
  inputIndex.value = 0
  message.value = 'Osserva e ascolta la sequenza.'
  const stepDelay = 620

  sequence.value.forEach((padIndex, index) => {
    schedule(
      () => {
        activePad.value = padIndex
        playTone(pads[padIndex].tone)
        schedule(() => {
          activePad.value = null
        }, 360)
      },
      500 + index * stepDelay,
    )
  })

  schedule(
    () => {
      activePad.value = null
      status.value = 'input'
      message.value = 'Ripeti la sequenza!'
    },
    500 + sequence.value.length * stepDelay,
  )
}

function pressPad(padIndex: number) {
  if (status.value !== 'input') return
  activePad.value = padIndex
  playTone(pads[padIndex].tone)
  schedule(() => {
    activePad.value = null
  }, 220)

  if (padIndex !== sequence.value[inputIndex.value]) {
    clearTimers()
    status.value = 'lost'
    message.value = 'Sequenza sbagliata. Riprova!'
    return
  }

  inputIndex.value += 1
  if (inputIndex.value >= sequence.value.length) {
    if (sequence.value.length >= 7) {
      status.value = 'won'
      message.value = 'Hai completato tutte le sequenze!'
      return
    }
    message.value = 'Bravissimo! Nuova nota in arrivo…'
    schedule(nextRound, 700)
  }
}

function nextRound() {
  sequence.value = [...sequence.value, randomPad()]
  round.value += 1
  playSequence()
}

function stopGame() {
  clearTimers()
  status.value = 'idle'
  sequence.value = []
  inputIndex.value = 0
  round.value = 1
  activePad.value = null
  message.value = 'Premi Inizia e ascolta la sequenza.'
}

function restartGame() {
  startGame()
}
</script>

<template>
  <GameLayout :title="game.title" :emoji="game.emoji" :subtitle="game.description">
    <template #actions>
      <span class="rounded-2xl bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700">
        Round {{ round }} · {{ sequence.length }} note
      </span>
    </template>

    <div
      v-if="status === 'idle'"
      class="flex h-full min-h-[18rem] flex-col items-center justify-center gap-4 text-center"
    >
      <span class="text-6xl" aria-hidden="true">🎵</span>
      <div>
        <p class="font-display text-2xl font-bold text-brand-700">Memory melodico</p>
        <p class="mt-1 text-slate-500">
          Ascolta la sequenza di note e riproducila cliccando le campane nello stesso ordine.
        </p>
      </div>
      <div class="flex flex-wrap justify-center gap-2 text-sm text-slate-500">
        <span class="rounded-full bg-brand-50 px-3 py-1">🎧 Ascolta</span>
        <span class="rounded-full bg-brand-50 px-3 py-1">👆 Ripeti</span>
        <span class="rounded-full bg-brand-50 px-3 py-1">🚀 Fino a 7 note</span>
      </div>
    </div>

    <div
      v-else-if="status === 'won' || status === 'lost'"
      class="flex h-full min-h-[18rem] flex-col items-center justify-center gap-4 text-center"
    >
      <span class="text-6xl" aria-hidden="true">{{ status === 'won' ? '🏆' : '💡' }}</span>
      <div>
        <p
          class="font-display text-3xl font-bold"
          :class="status === 'won' ? 'text-fun-green' : 'text-fun-amber'"
        >
          {{ status === 'won' ? 'Sfida completata!' : 'Quasi!' }}
        </p>
        <p class="mt-1 text-slate-500">{{ message }}</p>
      </div>
      <p class="rounded-2xl bg-brand-50 px-4 py-2 font-semibold text-brand-700">
        Sei arrivato a {{ sequence.length }} note
      </p>
    </div>

    <div v-else class="mx-auto flex h-full w-full max-w-2xl flex-col gap-5">
      <div class="text-center">
        <p class="font-display text-2xl font-bold text-brand-700">
          {{ status === 'showing' ? 'Osserva la sequenza' : 'Tocca a te!' }}
        </p>
        <p class="text-slate-500">{{ message }}</p>
      </div>

      <div class="grid grid-cols-2 gap-3 sm:gap-4">
        <button
          v-for="(pad, padIndex) in pads"
          :key="pad.name"
          type="button"
          class="flex aspect-square flex-col items-center justify-center rounded-3xl text-xl font-bold text-white shadow-fun transition-all duration-150 sm:text-2xl"
          :class="[
            activePad === padIndex
              ? 'scale-105 ring-4 ring-white brightness-110'
              : 'brightness-100',
            status === 'input'
              ? 'cursor-pointer hover:brightness-105 active:scale-95'
              : 'cursor-default',
          ]"
          :style="{ backgroundColor: pad.color }"
          :disabled="status !== 'input'"
          @click="pressPad(padIndex)"
        >
          <span class="text-3xl">{{ ['🔴', '🔵', '🟢', '🟡'][padIndex] }}</span>
          <span>{{ pad.name }}</span>
        </button>
      </div>

      <div
        class="rounded-2xl bg-brand-50 px-4 py-2 text-center text-sm font-semibold text-brand-700"
      >
        Round {{ round }} · sequenza di {{ sequence.length }} note
      </div>
    </div>

    <template #controls>
      <GameControls
        :started="playing"
        :finished="finished"
        @start="startGame"
        @stop="stopGame"
        @restart="restartGame"
      />
    </template>
  </GameLayout>
</template>
