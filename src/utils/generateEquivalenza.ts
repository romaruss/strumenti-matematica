export type EquivalenzaFamilyId = 'numeri' | 'lunghezza' | 'massa' | 'capacita';

export interface EquivalenzaUnit {
  symbol: string;
  name: string;
  power: number;
}

export interface EquivalenzaFamily {
  id: EquivalenzaFamilyId;
  label: string;
  emoji: string;
  units: EquivalenzaUnit[];
  thousandsUnits?: EquivalenzaUnit[];
}

export interface EquivalenzaGenerationOptions {
  families: Record<EquivalenzaFamilyId, boolean>;
  includeSubmultiples: boolean;
  includeThousands: boolean;
  allowComma: boolean;
  tableMode: boolean;
}

export interface EquivalenzaQuestion {
  familyId: EquivalenzaFamilyId;
  familyLabel: string;
  familyEmoji: string;
  units: EquivalenzaUnit[];
  fromIndex: number;
  toIndex: number;
  from: EquivalenzaUnit;
  to: EquivalenzaUnit;
  value: number;
  answerValue: number;
  displayValue: string;
  answerText: string;
  correctAnswer: string;
  prompt: string;
  commaAfterIndex: number | null;
  signature: string;
}

export const EQUIVALENZA_FAMILIES: EquivalenzaFamily[] = [
  {
    id: 'numeri',
    label: 'Numeri',
    emoji: '🧮',
    units: [
      { symbol: 'Mln', name: 'milioni', power: 6 },
      { symbol: 'hk', name: 'centinaia di migliaia', power: 5 },
      { symbol: 'dak', name: 'decine di migliaia', power: 4 },
      { symbol: 'k', name: 'migliaia', power: 3 },
      { symbol: 'h', name: 'centinaia', power: 2 },
      { symbol: 'da', name: 'decine', power: 1 },
      { symbol: 'u', name: 'unità', power: 0 },
      { symbol: 'd', name: 'decimi', power: -1 },
      { symbol: 'c', name: 'centesimi', power: -2 },
      { symbol: 'm', name: 'millesimi', power: -3 },
    ],
  },
  {
    id: 'lunghezza',
    label: 'Metri',
    emoji: '📏',
    units: [
      { symbol: 'km', name: 'chilometri', power: 3 },
      { symbol: 'hm', name: 'ettometri', power: 2 },
      { symbol: 'dam', name: 'decametri', power: 1 },
      { symbol: 'm', name: 'metri', power: 0 },
      { symbol: 'dm', name: 'decimetri', power: -1 },
      { symbol: 'cm', name: 'centimetri', power: -2 },
      { symbol: 'mm', name: 'millimetri', power: -3 },
    ],
  },
  {
    id: 'massa',
    label: 'Grammi',
    emoji: '⚖️',
    units: [
      { symbol: 'kg', name: 'chilogrammi', power: 3 },
      { symbol: 'hg', name: 'ettogrammi', power: 2 },
      { symbol: 'dag', name: 'decagrammi', power: 1 },
      { symbol: 'g', name: 'grammi', power: 0 },
      { symbol: 'dg', name: 'decigrammi', power: -1 },
      { symbol: 'cg', name: 'centigrammi', power: -2 },
      { symbol: 'mg', name: 'milligrammi', power: -3 },
    ],
    thousandsUnits: [
      { symbol: 'Mg', name: 'megagrammi', power: 6 },
      { symbol: '100 kg', name: 'centinaia di kg', power: 5 },
      { symbol: '10 kg', name: 'decine di kg', power: 4 },
    ],
  },
  {
    id: 'capacita',
    label: 'Litri',
    emoji: '🧪',
    units: [
      { symbol: 'kl', name: 'chilolitri', power: 3 },
      { symbol: 'hl', name: 'ettolitri', power: 2 },
      { symbol: 'dal', name: 'decalitri', power: 1 },
      { symbol: 'l', name: 'litri', power: 0 },
      { symbol: 'dl', name: 'decilitri', power: -1 },
      { symbol: 'cl', name: 'centilitri', power: -2 },
      { symbol: 'ml', name: 'millilitri', power: -3 },
    ],
  },
];

export const EQUIVALENZA_FAMILY_IDS = EQUIVALENZA_FAMILIES.map((family) => family.id);

export function unitsForFamily(
  family: EquivalenzaFamily,
  includeSubmultiples: boolean,
  includeThousands = false,
): EquivalenzaUnit[] {
  const units =
    includeThousands && family.thousandsUnits
      ? [...family.thousandsUnits, ...family.units]
      : family.units;
  if (includeSubmultiples) return units;
  return units.filter((unit) => unit.power >= 0);
}

export function formatItalianNumber(value: number): string {
  const rounded = Math.round(value * 1000) / 1000;
  return String(rounded).replace('.', ',');
}

export function parseItalianNumber(input: string): number | null {
  const normalized = input.replace(/\s+/g, '').replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(normalized)) return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

export function placeValueDigits(value: number, unitIndex: number): Map<number, string> {
  const text = String(Math.round(Math.abs(value) * 1000) / 1000);
  const [integerPart, fractionPart = ''] = text.split('.');
  const digits = new Map<number, string>();

  for (let offset = 0; offset < integerPart.length; offset += 1) {
    const index = unitIndex - offset;
    if (index < 0) continue;
    digits.set(index, integerPart[integerPart.length - 1 - offset]);
  }

  for (let offset = 0; offset < fractionPart.length; offset += 1) {
    digits.set(unitIndex + 1 + offset, fractionPart[offset]);
  }

  return digits;
}

function randomInt(random: () => number, min: number, max: number): number {
  return min + Math.floor(random() * (max - min + 1));
}

function pickPair(
  units: EquivalenzaUnit[],
  tableMode: boolean,
  random: () => number,
): [number, number] {
  const pairs: [number, number][] = [];
  for (let fromIndex = 0; fromIndex < units.length; fromIndex += 1) {
    for (let toIndex = 0; toIndex < units.length; toIndex += 1) {
      if (fromIndex === toIndex) continue;
      if (tableMode && fromIndex >= toIndex) continue;
      if (Math.abs(fromIndex - toIndex) > 3) continue;
      pairs.push([fromIndex, toIndex]);
    }
  }

  if (pairs.length === 0) return [0, 1];
  return pairs[randomInt(random, 0, pairs.length - 1)];
}

export function generateEquivalenza(
  options: EquivalenzaGenerationOptions,
  random: () => number = Math.random,
): EquivalenzaQuestion {
  const enabled = EQUIVALENZA_FAMILIES.filter(
    (family) =>
      options.families[family.id] !== false &&
      unitsForFamily(family, options.includeSubmultiples, options.includeThousands).length >= 2,
  );
  const fallback = EQUIVALENZA_FAMILIES.find(
    (family) => family.id === 'lunghezza',
  ) as EquivalenzaFamily;
  const family = enabled.length > 0 ? enabled[randomInt(random, 0, enabled.length - 1)] : fallback;
  const units = unitsForFamily(family, options.includeSubmultiples, options.includeThousands);
  const [fromIndex, toIndex] = pickPair(units, options.tableMode, random);
  const from = units[fromIndex];
  const to = units[toIndex];
  const difference = from.power - to.power;
  const commaDesired = options.allowComma && random() < 0.65;

  let value: number;

  if (difference > 0) {
    const maxInteger = Math.min(999, 10 ** Math.min(6, fromIndex + 1) - 1);
    const integerPart = randomInt(random, 1, Math.max(1, maxInteger));

    if (commaDesired) {
      const maxTableFraction = Math.min(3, difference + Math.max(0, units.length - 1 - toIndex));
      const maxFractionDigits = options.tableMode ? maxTableFraction : Math.min(difference, 2);
      const denominator = 10 ** randomInt(random, 1, Math.max(1, maxFractionDigits));
      const fraction = randomInt(random, 1, denominator - 1);
      value = integerPart + fraction / denominator;
    } else {
      value = integerPart;
    }
  } else if (commaDesired) {
    const factor = 10 ** -difference;
    value = factor * randomInt(random, 1, 9) + randomInt(random, 1, factor - 1);
  } else {
    const factor = 10 ** -difference;
    value = factor * randomInt(random, 1, 9);
  }

  const answerValue = Math.round(value * 10 ** difference * 1000) / 1000;
  const displayValue = formatItalianNumber(value);
  const answerText = formatItalianNumber(answerValue);

  return {
    familyId: family.id,
    familyLabel: family.label,
    familyEmoji: family.emoji,
    units,
    fromIndex,
    toIndex,
    from,
    to,
    value,
    answerValue,
    displayValue,
    answerText,
    correctAnswer: `${answerText} ${to.symbol}`,
    prompt: `${displayValue} ${from.symbol} = ? ${to.symbol}`,
    commaAfterIndex: answerText.includes(',') ? toIndex : null,
    signature: `${family.id}:${from.symbol}>${to.symbol}:${displayValue}`,
  };
}

export function generateEquivalenze(
  count: number,
  options: EquivalenzaGenerationOptions,
  random: () => number = Math.random,
): EquivalenzaQuestion[] {
  const questions: EquivalenzaQuestion[] = [];
  const seen = new Set<string>();
  let attempts = 0;
  const maxAttempts = Math.max(count * 40, 200);

  while (questions.length < count && attempts < maxAttempts) {
    attempts += 1;
    const question = generateEquivalenza(options, random);
    if (seen.has(question.signature)) continue;
    seen.add(question.signature);
    questions.push(question);
  }

  while (questions.length < count) {
    questions.push(generateEquivalenza(options, random));
  }

  return questions;
}
