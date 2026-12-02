export interface Operation {
  expression: string
  correctAnswer: number | string | null
}

export interface SelectedOptions {
  Addizioni: string[]
  Sottrazioni: string[]
  Moltiplicazioni: string[]
  Divisioni: string[]
}

const extractedOperations: Operation[] = []

const getRandomNumber = (min: number, max: number): number => {
  if (max < min) max = min
  return Math.floor(Math.random() * (max - min + 1)) + min
}

export function resetOperations(): void {
  extractedOperations.length = 0
}

const isDuplicate = (expression: string): boolean =>
  extractedOperations.some((op) => op.expression === expression)

/** Sceglie un addendo, opzionalmente solo decine tonde (multipli di 10). */
function pickAddend(max: number, tensOnly: boolean): number {
  if (max < 1) return 1
  if (tensOnly) {
    const maxTens = Math.floor(max / 10)
    if (maxTens >= 1) return getRandomNumber(1, maxTens) * 10
  }
  return getRandomNumber(1, max)
}

export function generateOperation(selectedOptions: SelectedOptions): Operation {
  const categories: string[] = []

  const add = (list: string[], name: string) => {
    if (list.includes(name)) categories.push(name)
  }

  add(selectedOptions.Addizioni, 'Add10')
  add(selectedOptions.Addizioni, 'Add20')
  add(selectedOptions.Addizioni, 'Add100')
  add(selectedOptions.Sottrazioni, 'Sub10')
  add(selectedOptions.Sottrazioni, 'Sub20')
  add(selectedOptions.Sottrazioni, 'Sub100')
  add(selectedOptions.Moltiplicazioni, 'MultTab')
  add(selectedOptions.Moltiplicazioni, 'MultNoCarry')
  add(selectedOptions.Moltiplicazioni, 'MultCarry')
  add(selectedOptions.Divisioni, 'DivTabelline')
  add(selectedOptions.Divisioni, 'DivNoResto')
  add(selectedOptions.Divisioni, 'DivResto')
  add(selectedOptions.Divisioni, 'DivRestoInt')

  if (categories.length === 0) {
    return { expression: 'Nessuna operazione disponibile', correctAnswer: null }
  }

  const chosenCategory = categories[Math.floor(Math.random() * categories.length)]
  let operation: Operation = { expression: '', correctAnswer: null }

  switch (chosenCategory) {
    case 'Add10':
      operation = generateAdd10()
      break
    case 'Add20':
      operation = generateAdd20()
      break
    case 'Add100':
      operation = generateAdd100(selectedOptions)
      break
    case 'Sub10':
      operation = generateSub10()
      break
    case 'Sub20':
      operation = generateSub20()
      break
    case 'Sub100':
      operation = generateSub100()
      break
    case 'MultTab':
      operation = generateMultTab()
      break
    case 'MultNoCarry':
      operation = generateMultNoCarry()
      break
    case 'MultCarry':
      operation = generateMultCarry()
      break
    case 'DivTabelline':
      operation = generateDivTabelline()
      break
    case 'DivNoResto':
      operation = generateDivNoResto()
      break
    case 'DivResto':
      operation = generateDivResto()
      break
    case 'DivRestoInt':
      operation = generateDivRestoInt()
      break
  }

  extractedOperations.push(operation)
  return operation
}

/* ----------------------------- Addizioni ----------------------------- */

function generateAdd10(): Operation {
  let addend1: number, addend2: number, expression: string
  do {
    addend1 = getRandomNumber(1, 9)
    addend2 = getRandomNumber(1, 10 - addend1)
    expression = `${addend1} + ${addend2}`
  } while (isDuplicate(expression))
  return { expression, correctAnswer: addend1 + addend2 }
}

function generateAdd20(): Operation {
  let addend1: number, addend2: number, sum: number, expression: string
  do {
    addend1 = getRandomNumber(1, 19)
    addend2 = getRandomNumber(1, 19)
    sum = addend1 + addend2
    expression = `${addend1} + ${addend2}`
  } while (sum < 11 || sum > 20 || isDuplicate(expression))
  return { expression, correctAnswer: sum }
}

function generateAdd100(opts: SelectedOptions): Operation {
  const three = opts.Addizioni.includes('ThreeAddends')
  const firstTens = opts.Addizioni.includes('FirstAddendTens')
  const secondTens = opts.Addizioni.includes('SecondAddendTens')
  const thirdTens = opts.Addizioni.includes('ThirdAddendTens')

  let a1 = 1
  let a2 = 1
  let a3 = 0
  let expression = ''
  let attempts = 0

  do {
    attempts++
    a1 = pickAddend(98, firstTens)
    a2 = pickAddend(Math.max(1, 99 - a1), secondTens)

    if (three) {
      const rem = 100 - a1 - a2
      if (rem < 1) {
        expression = ''
        continue
      }
      a3 = pickAddend(rem, thirdTens)
      if (a3 < 1) {
        expression = ''
        continue
      }
      expression = `${a1} + ${a2} + ${a3}`
    } else {
      expression = `${a1} + ${a2}`
    }
  } while ((!expression || isDuplicate(expression)) && attempts < 300)

  if (!expression) expression = `${a1} + ${a2}`

  const total = three ? a1 + a2 + a3 : a1 + a2
  return { expression, correctAnswer: total }
}

/* ----------------------------- Sottrazioni ---------------------------- */

function generateSub10(): Operation {
  let minuend: number, subtrahend: number, expression: string
  do {
    minuend = getRandomNumber(1, 10)
    subtrahend = getRandomNumber(1, minuend)
    expression = `${minuend} - ${subtrahend}`
  } while (isDuplicate(expression) || minuend - subtrahend === 0)
  return { expression, correctAnswer: minuend - subtrahend }
}

function generateSub20(): Operation {
  let minuend: number, subtrahend: number, expression: string
  do {
    minuend = getRandomNumber(1, 20)
    subtrahend = getRandomNumber(1, minuend)
    expression = `${minuend} - ${subtrahend}`
  } while (isDuplicate(expression) || minuend - subtrahend === 0)
  return { expression, correctAnswer: minuend - subtrahend }
}

function generateSub100(): Operation {
  let minuend: number, subtrahend: number, expression: string
  do {
    minuend = getRandomNumber(1, 100)
    subtrahend = getRandomNumber(1, minuend)
    expression = `${minuend} - ${subtrahend}`
  } while (isDuplicate(expression) || minuend - subtrahend === 0)
  return { expression, correctAnswer: minuend - subtrahend }
}

/* ---------------------------- Moltiplicazioni ------------------------ */

function generateMultTab(): Operation {
  let factor1: number, factor2: number, expression: string
  do {
    factor1 = getRandomNumber(2, 10)
    factor2 = getRandomNumber(2, 10)
    expression = `${factor1} × ${factor2}`
  } while (isDuplicate(expression))
  return { expression, correctAnswer: factor1 * factor2 }
}

function generateMultNoCarry(): Operation {
  let factor1: number, factor2: number, expression: string, tens: number, units: number
  do {
    factor2 = getRandomNumber(2, 9)
    tens = getRandomNumber(1, 9)
    units = getRandomNumber(0, 9)
    factor1 = tens * 10 + units
  } while (tens * factor2 >= 10 || units * factor2 >= 10 || isDuplicate(`${factor1} × ${factor2}`))

  expression = `${factor1} × ${factor2}`
  return { expression, correctAnswer: factor1 * factor2 }
}

function generateMultCarry(): Operation {
  let factor1: number, factor2: number, expression: string, tens: number, units: number
  do {
    factor2 = getRandomNumber(2, 9)
    tens = getRandomNumber(1, 9)
    units = getRandomNumber(0, 9)
    factor1 = tens * 10 + units
  } while ((tens * factor2 < 10 && units * factor2 < 10) || isDuplicate(`${factor1} × ${factor2}`))

  expression = `${factor1} × ${factor2}`
  return { expression, correctAnswer: factor1 * factor2 }
}

/* ------------------------------ Divisioni ---------------------------- */

function generateDivTabelline(): Operation {
  let dividend: number, divisor: number, expression: string
  do {
    divisor = getRandomNumber(1, 10)
    const quotient = getRandomNumber(1, 10)
    dividend = divisor * quotient
    expression = `${dividend} ÷ ${divisor}`
  } while (isDuplicate(expression))
  return { expression, correctAnswer: dividend / divisor }
}

function generateDivNoResto(): Operation {
  let divisor: number, multiple1: number, multiple2: number, dividend: number, expression: string
  do {
    do {
      divisor = getRandomNumber(2, 9)

      do {
        multiple1 = getRandomNumber(1, 9) * divisor
      } while (multiple1 >= 10)

      do {
        multiple2 = getRandomNumber(1, 9) * divisor
      } while (multiple2 >= 10)

      dividend = multiple1 * 10 + multiple2
    } while (dividend / divisor <= 10)

    expression = `${dividend} ÷ ${divisor}`
  } while (isDuplicate(expression))
  return { expression, correctAnswer: dividend / divisor }
}

function generateDivResto(): Operation {
  let divisor: number,
    multiple1: number,
    multiple2: number,
    dividend: number,
    expression: string,
    dividendNoResto: number,
    resto: number
  do {
    do {
      divisor = getRandomNumber(2, 9)

      do {
        multiple1 = getRandomNumber(1, 9) * divisor
      } while (multiple1 >= 10)

      do {
        multiple2 = getRandomNumber(0, 9) * divisor
      } while (multiple2 >= 9)

      do {
        resto = getRandomNumber(1, divisor - 1)
      } while (resto + multiple2 >= 10)

      dividend = multiple1 * 10 + multiple2 + resto
      dividendNoResto = multiple1 * 10 + multiple2
    } while (dividend / divisor <= 10)

    expression = `${dividend} ÷ ${divisor}`
  } while (isDuplicate(expression))
  return { expression, correctAnswer: `${dividendNoResto / divisor} + ${resto}` }
}

function generateDivRestoInt(): Operation {
  let divisor: number,
    multiple1: number,
    multiple2: number,
    dividend: number,
    expression: string,
    resto: number
  do {
    do {
      divisor = getRandomNumber(2, 8)

      do {
        multiple1 = getRandomNumber(1, 9) * divisor
      } while (multiple1 >= 9)

      do {
        resto = getRandomNumber(1, divisor - 1)
      } while (resto + multiple1 >= 10)

      do {
        multiple2 = getRandomNumber(0, 9)
      } while ((resto * 10 + multiple2) % divisor > 0)

      dividend = (multiple1 + resto) * 10 + multiple2
    } while (dividend / divisor <= 10)

    expression = `${dividend} ÷ ${divisor}`
  } while (isDuplicate(expression))
  return { expression, correctAnswer: `${dividend / divisor}` }
}
