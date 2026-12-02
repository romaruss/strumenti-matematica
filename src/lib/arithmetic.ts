import type { ArithmeticGridConfig } from '@shared/schema'

export interface GeneratedOperation {
  left: number
  right: number
  symbol: string
  answer: number
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hashString(value: string): number {
  let hash = 2166136261
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

export function generateArithmeticOperations(
  config: ArithmeticGridConfig,
): GeneratedOperation[] {
  const seed =
    config.seed ??
    hashString(
      `${config.instruction}|${config.operation}|${config.minVal}|${config.maxVal}|${config.count}`,
    )

  const random = mulberry32(seed)
  const intBetween = (min: number, max: number) =>
    Math.floor(random() * (max - min + 1)) + min

  const minVal = Math.max(0, config.minVal)
  const maxVal = Math.max(minVal + 1, config.maxVal)
  const operations: GeneratedOperation[] = []

  for (let index = 0; index < config.count; index++) {
    const kind =
      config.operation === 'mixed'
        ? (['add', 'sub', 'mul', 'div'] as const)[intBetween(0, 3)]
        : config.operation

    if (kind === 'add') {
      const left = intBetween(minVal, maxVal)
      const right = intBetween(minVal, maxVal)
      operations.push({ left, right, symbol: '+', answer: left + right })
    } else if (kind === 'sub') {
      let left = intBetween(minVal, maxVal)
      let right = intBetween(minVal, maxVal)
      if (right > left) {
        ;[left, right] = [right, left]
      }
      operations.push({ left, right, symbol: '−', answer: left - right })
    } else if (kind === 'mul') {
      const cap = Math.max(2, Math.min(maxVal, 12))
      const floor = Math.max(1, Math.min(minVal, cap))
      const left = intBetween(floor, cap)
      const right = intBetween(floor, cap)
      operations.push({ left, right, symbol: '×', answer: left * right })
    } else {
      const divisor = intBetween(2, 9)
      const quotient = intBetween(1, 12)
      operations.push({
        left: divisor * quotient,
        right: divisor,
        symbol: '÷',
        answer: quotient,
      })
    }
  }

  return operations
}
