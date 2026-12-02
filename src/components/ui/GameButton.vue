<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'ghost'
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    block?: boolean
  }>(),
  { variant: 'primary', size: 'md', disabled: false, block: false },
)

const variants: Record<string, string> = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 shadow-fun',
  secondary:
    'bg-white text-brand-700 border-2 border-brand-200 hover:border-brand-400 hover:bg-brand-50',
  success: 'bg-fun-green text-white hover:brightness-95 shadow-fun',
  danger: 'bg-fun-red text-white hover:brightness-95 shadow-fun',
  warning: 'bg-fun-amber text-white hover:brightness-95 shadow-fun',
  ghost: 'bg-transparent text-brand-700 hover:bg-brand-100',
}

const sizes: Record<string, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-5 py-2.5 text-base',
  lg: 'px-7 py-3.5 text-lg',
}

const classes = computed(() => [
  'inline-flex items-center justify-center gap-2 rounded-2xl font-display font-semibold transition-transform duration-150 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100',
  variants[props.variant],
  sizes[props.size],
  props.block ? 'w-full' : '',
])
</script>

<template>
  <button :class="classes" :disabled="disabled">
    <slot />
  </button>
</template>
