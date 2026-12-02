<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import type { Placement, SheetPage } from '@shared/schema'
import ActivityRenderer from './ActivityRenderer.vue'

type GridCell = { row: number; col: 0 | 1 }
type DragMode = 'move' | 'resize'
type MovePayload = { index: number; row: number; col: 0 | 1 }
type ResizePayload = { index: number; colsSpan: 1 | 2; rowsSpan: 1 | 2 | 3 | 4 }

interface DragState {
  index: number
  mode: DragMode
  pointerId: number
  startRow: number
  startCol: 0 | 1
  startCols: 1 | 2
  startRows: 1 | 2 | 3 | 4
  pointerStartRow: number
  pointerStartCol: 0 | 1
  offsetRow: number
  offsetCol: number
}

const props = defineProps<{ page: SheetPage }>()
const emit = defineEmits<{
  (e: 'remove', index: number): void
  (e: 'move', payload: MovePayload): void
  (e: 'resize', payload: ResizePayload): void
}>()

const gridRef = ref<HTMLElement | null>(null)
const dragState = ref<DragState | null>(null)

function placementStyle(placement: Placement) {
  return {
    gridColumn: `${placement.col + 1} / span ${placement.activity.layout.colsSpan}`,
    gridRow: `${placement.row + 1} / span ${placement.activity.layout.rowsSpan}`,
  }
}

function pointToCell(clientX: number, clientY: number): GridCell | null {
  const grid = gridRef.value
  if (!grid) return null

  const rect = grid.getBoundingClientRect()
  const style = getComputedStyle(grid)
  const gapX = Number.parseFloat(style.columnGap) || 0
  const gapY = Number.parseFloat(style.rowGap) || 0
  const cellWidth = (rect.width - gapX) / 2
  const cellHeight = (rect.height - gapY * 3) / 4
  const x = clientX - rect.left
  const y = clientY - rect.top
  const row = Math.max(0, Math.min(3, Math.floor(y / (cellHeight + gapY))))
  const col = Math.max(0, Math.min(1, Math.floor(x / (cellWidth + gapX))))

  return { row, col: col as 0 | 1 }
}

function isAreaFree(
  index: number,
  row: number,
  col: 0 | 1,
  colsSpan: 1 | 2,
  rowsSpan: 1 | 2 | 3 | 4,
): boolean {
  if (col + colsSpan > 2 || row + rowsSpan > 4) return false

  const occupied = new Set<string>()

  props.page.placements.forEach((placement, placementIndex) => {
    if (placementIndex === index) return

    for (let r = placement.row; r < placement.row + placement.activity.layout.rowsSpan; r++) {
      for (let c = placement.col; c < placement.col + placement.activity.layout.colsSpan; c++) {
        occupied.add(`${r}:${c}`)
      }
    }
  })

  for (let r = row; r < row + rowsSpan; r++) {
    for (let c = col; c < col + colsSpan; c++) {
      if (occupied.has(`${r}:${c}`)) return false
    }
  }

  return true
}

function stopDrag() {
  dragState.value = null
  document.body.classList.remove('a4-dragging')
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', endDrag)
  window.removeEventListener('pointercancel', endDrag)
  window.removeEventListener('blur', stopDrag)
}

function onPointerMove(event: PointerEvent) {
  const state = dragState.value
  if (!state || event.pointerId !== state.pointerId) return

  const placement = props.page.placements[state.index]
  if (!placement) {
    stopDrag()
    return
  }

  const cell = pointToCell(event.clientX, event.clientY)
  if (!cell) return

  if (state.mode === 'move') {
    const row = Math.max(0, Math.min(4 - state.startRows, cell.row - state.offsetRow))
    const col = Math.max(
      0,
      Math.min(2 - state.startCols, cell.col - state.offsetCol),
    ) as 0 | 1

    if (row === placement.row && col === placement.col) return
    if (!isAreaFree(state.index, row, col, state.startCols, state.startRows)) return

    emit('move', { index: state.index, row, col })
    return
  }

  const deltaCol = cell.col - state.pointerStartCol
  const deltaRow = cell.row - state.pointerStartRow
  const colsSpan = Math.max(
    1,
    Math.min(2 - state.startCol, state.startCols + deltaCol),
  ) as 1 | 2
  const rowsSpan = Math.max(
    1,
    Math.min(4 - state.startRow, state.startRows + deltaRow),
  ) as 1 | 2 | 3 | 4

  if (
    colsSpan === placement.activity.layout.colsSpan &&
    rowsSpan === placement.activity.layout.rowsSpan
  ) {
    return
  }
  if (!isAreaFree(state.index, state.startRow, state.startCol, colsSpan, rowsSpan)) return

  emit('resize', { index: state.index, colsSpan, rowsSpan })
}

function endDrag(event?: PointerEvent) {
  const state = dragState.value
  if (!state) return
  if (event && event.pointerId !== state.pointerId) return
  stopDrag()
}

function startDrag(index: number, mode: DragMode, event: PointerEvent) {
  if (event.pointerType === 'mouse' && event.button !== 0) return

  const placement = props.page.placements[index]
  if (!placement) return

  const cell = pointToCell(event.clientX, event.clientY)
  if (!cell) return

  event.preventDefault()
  event.stopPropagation()
  stopDrag()

  dragState.value = {
    index,
    mode,
    pointerId: event.pointerId,
    startRow: placement.row,
    startCol: placement.col,
    startCols: placement.activity.layout.colsSpan,
    startRows: placement.activity.layout.rowsSpan,
    pointerStartRow: cell.row,
    pointerStartCol: cell.col,
    offsetRow: cell.row - placement.row,
    offsetCol: cell.col - placement.col,
  }

  document.body.classList.add('a4-dragging')
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', endDrag)
  window.addEventListener('pointercancel', endDrag)
  window.addEventListener('blur', stopDrag)
}

function startMove(index: number, event: PointerEvent) {
  startDrag(index, 'move', event)
}

function startResize(index: number, event: PointerEvent) {
  startDrag(index, 'resize', event)
}

onBeforeUnmount(stopDrag)
</script>

<template>
  <div class="a4-page">
    <div ref="gridRef" class="a4-grid" :class="{ 'is-dragging': dragState }">
      <div
        v-for="(placement, index) in page.placements"
        :key="`${placement.activity.id}-${index}`"
        class="a4-slot"
        :class="{ 'is-dragging': dragState?.index === index }"
        :style="placementStyle(placement)"
      >
        <button
          class="slot-move no-print"
          type="button"
          title="Trascina per spostare"
          aria-label="Sposta attività"
          @pointerdown="startMove(index, $event)"
        >
          ✥
        </button>
        <button
          class="slot-remove no-print"
          type="button"
          title="Rimuovi attività"
          @click="emit('remove', index)"
        >
          ✕
        </button>
        <ActivityRenderer :activity="placement.activity" />
        <button
          class="slot-resize no-print"
          type="button"
          title="Trascina per ridimensionare"
          aria-label="Ridimensiona attività"
          @pointerdown="startResize(index, $event)"
        >
          ◢
        </button>
      </div>
    </div>
  </div>
</template>
