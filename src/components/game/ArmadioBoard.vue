<script setup lang="ts">
withDefaults(
  defineProps<{
    highlight?: number
    revealNumbers?: boolean
    extracted?: Set<number>
  }>(),
  { highlight: -1, revealNumbers: false },
)

const groups = Array.from({ length: 4 }, (_, groupIndex) => {
  const groupRow = Math.floor(groupIndex / 2)
  const groupCol = groupIndex % 2

  return Array.from({ length: 25 }, (_, localIndex) => {
    const row = Math.floor(localIndex / 5)
    const col = localIndex % 5
    const index = (groupRow * 5 + row) * 10 + groupCol * 5 + col

    return { index, number: index + 1 }
  })
})
</script>

<template>
  <div class="armadio-board grid w-full grid-cols-2 gap-2 sm:gap-3">
    <div
      v-for="(group, groupIndex) in groups"
      :key="groupIndex"
      class="armadio-group grid grid-cols-5 gap-1 sm:gap-1.5"
    >
      <div
        v-for="dot in group"
        :key="dot.index"
        class="armadio-dot flex aspect-square items-center justify-center rounded-full text-[0.55rem] font-bold transition-all duration-200 sm:text-xs"
        :class="
          dot.index === highlight || (revealNumbers && extracted?.has(dot.index))
            ? 'scale-105 bg-fun-red text-white shadow'
            : 'bg-fun-green/80 text-white/60'
        "
      >
        <span v-if="revealNumbers && extracted?.has(dot.index)">{{ dot.number }}</span>
      </div>
    </div>
  </div>
</template>
