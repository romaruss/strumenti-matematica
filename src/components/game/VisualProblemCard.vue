<script setup lang="ts">
import { computed } from 'vue'
import VisualIcon from './VisualIcon.vue'
import { VISUAL_THEMES } from '@/config/visualIcons'
import {
  ARCHETYPE_LABELS,
  type VisualBoxData,
  type VisualProblem,
} from '@/utils/generateVisualProblem'

const props = withDefaults(
  defineProps<{
    problem: VisualProblem
    number: number
    solution?: boolean
    interactive?: boolean
    focus?: boolean
  }>(),
  { solution: false, interactive: false, focus: false },
)

defineEmits<{
  regenerate: []
}>()

interface IconPlacement {
  x: number
  y: number
  size: number
}

interface BoxLayout {
  box: VisualBoxData
  x: number
  y: number
  w: number
  h: number
}

interface GridCell {
  x: number
  y: number
  cell: number
  icon: number
}

const scene = computed(() => props.problem.scene)
const boxScene = computed(() => (scene.value.kind === 'boxes' ? scene.value : null))
const gridScene = computed(() => (scene.value.kind === 'grid' ? scene.value : null))
const fractionScene = computed(() => (scene.value.kind === 'fraction' ? scene.value : null))
const theme = computed(() => VISUAL_THEMES[props.problem.theme])
const archetypeLabel = computed(() => ARCHETYPE_LABELS[props.problem.archetype])
const roughId = computed(() => `visual-rough-${props.problem.id}`)
const roughFilter = computed(() => `url(#${roughId.value})`)
const arrowId = computed(() => `visual-arrow-${props.problem.id}`)

const boxLayouts = computed<BoxLayout[]>(() => {
  const boxes = boxScene.value?.boxes ?? []
  if (boxes.length === 1) {
    const first = boxes[0]
    return first ? [{ box: first, x: 24, y: 24, w: 432, h: 252 }] : []
  }
  const layouts: BoxLayout[] = []
  const first = boxes[0]
  const second = boxes[1]
  const compactUnknown = second?.unknown === true && second.count === null
  if (first) {
    layouts.push(
      compactUnknown
        ? { box: first, x: 24, y: 22, w: 432, h: 166 }
        : { box: first, x: 24, y: 22, w: 432, h: 122 },
    )
  }
  if (second) {
    layouts.push(
      compactUnknown
        ? { box: second, x: 24, y: 198, w: 432, h: 78 }
        : { box: second, x: 24, y: 158, w: 432, h: 122 },
    )
  }
  return layouts
})

function iconArea(layout: BoxLayout) {
  return {
    x: layout.x + 10,
    y: layout.y + 32,
    w: layout.w - 20,
    h: layout.h - 40,
  }
}

function layoutIcons(
  count: number,
  x: number,
  y: number,
  w: number,
  h: number,
  preferredColumns?: number,
): IconPlacement[] {
  if (count <= 0) return []

  let columns = preferredColumns ?? 1
  if (!preferredColumns) {
    let bestSize = 0
    for (let candidate = 1; candidate <= count; candidate++) {
      const rows = Math.ceil(count / candidate)
      const size = Math.min(w / candidate, h / rows)
      if (size > bestSize) {
        bestSize = size
        columns = candidate
      }
    }
  }

  const rows = Math.ceil(count / columns)
  const stepX = w / columns
  const stepY = h / rows
  const size = Math.min(stepX, stepY) * 0.72
  const cappedSize = Math.min(size, 46)

  return Array.from({ length: count }, (_, index) => {
    const column = index % columns
    const row = Math.floor(index / columns)
    return {
      x: x + column * stepX + (stepX - cappedSize) / 2,
      y: y + row * stepY + (stepY - cappedSize) / 2,
      size: cappedSize,
    }
  })
}

function boxIcons(layout: BoxLayout): IconPlacement[] {
  if (layout.box.count === null) return []
  const area = iconArea(layout)
  return layoutIcons(layout.box.count, area.x, area.y, area.w, area.h)
}

function captionX(layout: BoxLayout): number {
  return layout.box.unknown && layout.box.count !== null
    ? layout.x + layout.w - 36
    : layout.x + layout.w - 12
}

function gridCells(rows: number, cols: number): GridCell[] {
  const gap = 6
  const areaX = 24
  const areaY = 20
  const areaW = 432
  const areaH = 258
  const cell = Math.min(
    (areaW - gap * (cols - 1)) / cols,
    (areaH - gap * (rows - 1)) / rows,
  )
  const gridW = cell * cols + gap * (cols - 1)
  const gridH = cell * rows + gap * (rows - 1)
  const startX = areaX + (areaW - gridW) / 2
  const startY = areaY + (areaH - gridH) / 2

  return Array.from({ length: rows * cols }, (_, index) => {
    const column = index % cols
    const row = Math.floor(index / cols)
    return {
      x: startX + column * (cell + gap),
      y: startY + row * (cell + gap),
      cell,
      icon: Math.min(cell * 0.68, 34),
    }
  })
}

function fractionIcons(total: number, columns: number): IconPlacement[] {
  return layoutIcons(total, 32, 32, 416, 208, columns).map((placement) => ({
    ...placement,
    size: Math.min(placement.size, 44),
  }))
}

interface ShadeBox {
  x: number
  y: number
  w: number
  h: number
}

function fractionShadeBoxes(total: number, columns: number, shaded: number): ShadeBox[] {
  if (shaded <= 0) return []
  const placements = fractionIcons(total, columns)
  const pad = 5
  const boxes: ShadeBox[] = []
  const fullRows = Math.floor(shaded / columns)

  if (fullRows > 0) {
    const first = placements[0]
    const last = placements[fullRows * columns - 1]
    if (first && last) {
      boxes.push({
        x: first.x - pad,
        y: first.y - pad,
        w: last.x + last.size - first.x + pad * 2,
        h: last.y + last.size - first.y + pad * 2,
      })
    }
  }

  const partial = shaded % columns
  if (partial > 0) {
    const rowStart = fullRows * columns
    const first = placements[rowStart]
    const last = placements[rowStart + partial - 1]
    if (first && last) {
      boxes.push({
        x: first.x - pad,
        y: first.y - pad,
        w: last.x + last.size - first.x + pad * 2,
        h: first.size + pad * 2,
      })
    }
  }

  return boxes
}
</script>

<template>
  <article class="visual-problem-card" :class="{ 'visual-problem-card--focus': focus }">
    <header class="visual-card-head">
      <span class="visual-number">{{ number }}</span>
      <div class="min-w-0 flex-1">
        <p class="visual-theme no-print">{{ theme.label }} · {{ archetypeLabel }}</p>
      </div>
      <button
        v-if="interactive"
        class="visual-regenerate no-print"
        type="button"
        title="Rigenera questo problema"
        aria-label="Rigenera questo problema"
        @click="$emit('regenerate')"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20 11a8 8 0 1 0-2.3 6.7" />
          <path d="M20 4v7h-7" />
        </svg>
      </button>
    </header>

    <div class="visual-scene">
      <svg viewBox="0 0 480 300" role="img" :aria-label="problem.question">
        <defs>
          <filter :id="roughId" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.8"
              numOctaves="1"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="0.35"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
          <marker
            :id="arrowId"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 Z" fill="#b91c1c" />
          </marker>
        </defs>
        <rect
          x="3"
          y="3"
          width="474"
          height="294"
          rx="18"
          fill="none"
          stroke="#78716c"
          stroke-width="1.4"
          stroke-dasharray="1.5 4.5"
          stroke-linecap="round"
        />
        <template v-if="boxScene">
          <g v-for="(layout, index) in boxLayouts" :key="index">
            <rect
              v-if="layout.box.unknown"
              :x="layout.x"
              :y="layout.y"
              :width="layout.w"
              :height="layout.h"
              rx="16"
              fill="none"
              stroke="#b91c1c"
              stroke-width="1.4"
              stroke-dasharray="2 4"
              stroke-linecap="round"
            />
            <text
              :x="layout.x + 4"
              :y="layout.y + 22"
              text-anchor="start"
              class="scene-label"
              fill="#57534e"
            >
              {{ layout.box.label }}
            </text>
            <g v-if="layout.box.count !== null" :filter="roughFilter">
              <VisualIcon
                v-for="(placement, iconIndex) in boxIcons(layout)"
                :key="iconIndex"
                :name="layout.box.icon"
                :x="placement.x"
                :y="placement.y"
                :size="placement.size"
                :tone="layout.box.accent ? 'accent' : 'normal'"
              />
            </g>
            <template v-if="layout.box.unknown">
              <template v-if="layout.box.count === null">
                <text
                  :x="layout.x + layout.w / 2"
                  :y="layout.y + layout.h / 2 + 18"
                  text-anchor="middle"
                  class="scene-question"
                  fill="#b91c1c"
                >
                  ?
                </text>
              </template>
              <text
                v-else
                :x="layout.x + layout.w - 10"
                :y="layout.y + 22"
                text-anchor="middle"
                class="scene-question scene-question-small"
                fill="#b91c1c"
              >
                ?
              </text>
            </template>
            <text
              v-if="layout.box.caption"
              :x="captionX(layout)"
              :y="layout.y + 22"
              text-anchor="end"
              class="scene-caption"
              :fill="layout.box.unknown ? '#b91c1c' : '#57534e'"
            >
              {{ layout.box.caption }}
            </text>
          </g>
        </template>

        <template v-else-if="gridScene">
          <g v-for="(cell, index) in gridCells(gridScene.rows, gridScene.cols)" :key="index">
            <g :filter="roughFilter">
              <VisualIcon
                :name="gridScene.icon"
                :x="cell.x + (cell.cell - cell.icon) / 2"
                :y="cell.y + (cell.cell - cell.icon) / 2"
                :size="cell.icon"
              />
            </g>
          </g>
        </template>

        <template v-else-if="fractionScene">
          <rect
            v-for="(box, index) in fractionShadeBoxes(
              fractionScene.total,
              fractionScene.columns,
              fractionScene.shaded,
            )"
            :key="`shade-${index}`"
            :x="box.x"
            :y="box.y"
            :width="box.w"
            :height="box.h"
            rx="9"
            fill="none"
            stroke="#b91c1c"
            stroke-width="1.4"
            stroke-dasharray="2 4"
            stroke-linecap="round"
          />
          <g :filter="roughFilter">
            <VisualIcon
              v-for="(placement, index) in fractionIcons(
                fractionScene.total,
                fractionScene.columns,
              )"
              :key="index"
              :name="fractionScene.icon"
              :x="placement.x"
              :y="placement.y"
              :size="placement.size"
              :tone="index < fractionScene.shaded ? 'accent' : 'muted'"
            />
          </g>
          <g transform="translate(24 276)">
            <circle cx="6" cy="6" r="5" fill="#a8a29e" stroke="#57534e" stroke-width="1.3" />
            <text x="17" y="10" class="scene-legend" fill="#57534e">colorati</text>
            <circle cx="88" cy="6" r="5" fill="#fffdf9" stroke="#a8a29e" stroke-width="1.3" />
            <text x="99" y="10" class="scene-legend" fill="#57534e">non colorati</text>
          </g>
        </template>
      </svg>
    </div>

    <p class="visual-question">{{ problem.question }}</p>

    <div v-if="solution" class="visual-solution">
      <span class="visual-solution-label">Risposta</span>
      <strong>{{ problem.answer }}</strong>
      <span class="visual-solution-detail">{{ problem.solution }}</span>
    </div>
    <div v-else class="visual-answer-line">
      <span>Risposta:</span>
      <span class="visual-line" />
    </div>
  </article>
</template>

<style scoped>
.visual-problem-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  box-sizing: border-box;
  padding: 3.2mm 3.8mm 3.6mm;
  border: 0;
  border-radius: 0;
  background: #fffdf9;
  color: #292524;
  break-inside: avoid;
  page-break-inside: avoid;
}

.visual-card-head {
  display: flex;
  flex: 0 0 auto;
  align-items: flex-start;
  gap: 2.2mm;
  margin-bottom: 2mm;
  padding-bottom: 1.4mm;
  border-bottom: 0.25mm dotted #d6d3d1;
}

.visual-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 8mm;
  height: 5.6mm;
  flex: 0 0 auto;
  border: 0.3mm solid #a8a29e;
  border-radius: 1.2mm;
  background: transparent;
  color: #57534e;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 8.6pt;
  font-style: italic;
  font-weight: 700;
  line-height: 1;
}

.visual-theme {
  margin: 0.8mm 0 0;
  overflow: hidden;
  color: #a8a29e;
  font-size: 6.1pt;
  font-style: italic;
  font-weight: 700;
  letter-spacing: 0.01em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.visual-regenerate {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 6.5mm;
  height: 6.5mm;
  flex: 0 0 auto;
  border: 0.25mm solid #d6d3d1;
  border-radius: 999px;
  background: transparent;
  color: #78716c;
  font-size: 10pt;
  line-height: 1;
  cursor: pointer;
}

.visual-regenerate:hover {
  border-color: #a8a29e;
  background: #f5f5f4;
  color: #57534e;
}

.visual-regenerate svg {
  width: 3.6mm;
  height: 3.6mm;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.8;
}

.visual-scene {
  min-height: 0;
  flex: 1 1 auto;
}

.visual-scene svg {
  display: block;
  width: 100%;
  height: 100%;
}

.scene-label {
  font-size: 9px;
  font-weight: 700;
}

.scene-caption {
  font-size: 9.5px;
  font-weight: 700;
}

.scene-question {
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 30px;
  font-style: italic;
  font-weight: 500;
}

.scene-question-small {
  font-size: 18px;
}

.scene-operator {
  font-size: 18px;
  font-weight: 700;
}

.scene-legend {
  font-size: 8px;
  font-weight: 700;
}

@media screen {
  .visual-problem-card--focus {
    padding: 20px 24px 22px;
  }

  .visual-problem-card--focus .visual-card-head {
    gap: 12px;
    margin-bottom: 14px;
    padding-bottom: 10px;
  }

  .visual-problem-card--focus .visual-number {
    width: 48px;
    height: 34px;
    border-radius: 7px;
    font-size: 1rem;
  }

  .visual-problem-card--focus .visual-theme {
    margin-top: 5px;
    font-size: 0.78rem;
  }

  .visual-problem-card--focus .visual-regenerate {
    width: 38px;
    height: 38px;
  }

  .visual-problem-card--focus .visual-regenerate svg {
    width: 21px;
    height: 21px;
  }

  .visual-problem-card--focus .visual-question {
    margin-top: 14px;
    font-size: 1.35rem;
    line-height: 1.35;
  }

  .visual-problem-card--focus .visual-answer-line,
  .visual-problem-card--focus .visual-solution {
    margin-top: 12px;
    font-size: 1rem;
  }

  .visual-problem-card--focus .visual-solution strong {
    font-size: 1.2rem;
  }
}

.visual-question {
  flex: 0 0 auto;
  margin: 1.6mm 0 0;
  color: #292524;
  font-size: 9.5pt;
  font-weight: 700;
  line-height: 1.3;
}

.visual-answer-line {
  display: flex;
  align-items: flex-end;
  gap: 1.6mm;
  flex: 0 0 auto;
  margin-top: 1.5mm;
  color: #78716c;
  font-size: 8pt;
  font-weight: 700;
}

.visual-line {
  display: block;
  flex: 1 1 auto;
  border-bottom: 0.25mm dotted #78716c;
  transform: translateY(-0.8mm);
}

.visual-solution {
  display: flex;
  flex: 0 0 auto;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 1mm 2mm;
  margin-top: 1.4mm;
  color: #7f1d1d;
  font-size: 8.2pt;
}

.visual-solution-label {
  color: #78716c;
  font-weight: 700;
  text-transform: uppercase;
}

.visual-solution strong {
  font-size: 10.5pt;
}

.visual-solution-detail {
  color: #57534e;
  font-weight: 700;
}
</style>
