<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    modelValue: string
    layout?: 'numeric' | 'text'
    allowPlus?: boolean
    disabled?: boolean
  }>(),
  { layout: 'numeric', allowPlus: false, disabled: false },
)

const emit = defineEmits<{ (e: 'update:modelValue', value: string): void }>()

const numericKeys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫']

const textRows = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
  ['à', 'è', 'é', 'ì', 'ò', 'ù'],
]

function press(key: string) {
  if (props.disabled) return
  if (key === '⌫') {
    emit('update:modelValue', props.modelValue.slice(0, -1))
    return
  }
  if (key === 'C') {
    emit('update:modelValue', '')
    return
  }
  if (key === 'spazio') {
    emit('update:modelValue', `${props.modelValue} `)
    return
  }
  emit('update:modelValue', props.modelValue + key)
}

function label(key: string) {
  if (key === '⌫') return '⌫'
  if (key === 'C') return 'C'
  if (key === 'spazio') return 'spazio'
  return key
}
</script>

<template>
  <div
    class="touch-manipulation select-none"
    :class="layout === 'text' ? 'w-full max-w-xl' : 'w-full max-w-sm'"
  >
    <div v-if="layout === 'numeric'" class="grid grid-cols-3 gap-1.5">
      <button
        v-for="key in numericKeys"
        :key="key"
        type="button"
        class="flex h-10 items-center justify-center rounded-xl bg-white text-lg font-bold text-slate-700 shadow-sm ring-1 ring-brand-100 transition active:scale-95 active:bg-brand-100 sm:h-11"
        :aria-label="key === '⌫' ? 'Cancella ultimo carattere' : key === 'C' ? 'Pulisci' : key"
        :disabled="disabled"
        @click="press(key)"
      >
        {{ label(key) }}
      </button>
      <button
        v-if="allowPlus"
        type="button"
        class="col-span-3 flex h-9 items-center justify-center rounded-xl bg-brand-50 text-lg font-bold text-brand-700 shadow-sm ring-1 ring-brand-100 transition active:scale-95 active:bg-brand-100"
        aria-label="Più"
        :disabled="disabled"
        @click="press('+')"
      >
        +
      </button>
    </div>

    <div v-else class="space-y-1">
      <div v-for="(row, rowIndex) in textRows" :key="rowIndex" class="flex justify-center gap-1">
        <button
          v-for="key in row"
          :key="key"
          type="button"
          class="flex h-9 min-w-0 flex-1 items-center justify-center rounded-lg bg-white text-sm font-bold text-slate-700 shadow-sm ring-1 ring-brand-100 transition active:scale-95 active:bg-brand-100 sm:h-10 sm:text-base"
          :aria-label="key"
          :disabled="disabled"
          @click="press(key)"
        >
          {{ key }}
        </button>
      </div>
      <div class="flex justify-center gap-1">
        <button
          type="button"
          class="flex h-9 min-w-0 flex-[4] items-center justify-center rounded-lg bg-brand-50 text-sm font-bold text-brand-700 shadow-sm ring-1 ring-brand-100 transition active:scale-95 active:bg-brand-100 sm:h-10"
          aria-label="Spazio"
          :disabled="disabled"
          @click="press('spazio')"
        >
          spazio
        </button>
        <button
          type="button"
          class="flex h-9 w-12 shrink-0 items-center justify-center rounded-lg bg-white text-sm font-bold text-slate-700 shadow-sm ring-1 ring-brand-100 transition active:scale-95 active:bg-brand-100 sm:h-10"
          aria-label="Cancella ultimo carattere"
          :disabled="disabled"
          @click="press('⌫')"
        >
          ⌫
        </button>
        <button
          type="button"
          class="flex h-9 w-12 shrink-0 items-center justify-center rounded-lg bg-white text-sm font-bold text-slate-700 shadow-sm ring-1 ring-brand-100 transition active:scale-95 active:bg-brand-100 sm:h-10"
          aria-label="Pulisci"
          :disabled="disabled"
          @click="press('C')"
        >
          C
        </button>
      </div>
    </div>
  </div>
</template>
