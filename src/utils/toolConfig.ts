export type NamePickerMode = 'exclusion' | 'all';
export type NamePickerAnimation = 'wheel' | 'slot' | 'cards';
export type TimerStyle = 'ring' | 'hourglass' | 'rocket';

export interface NamePickerConfig {
  classId: string;
  mode: NamePickerMode;
  animation: NamePickerAnimation;
  sound: boolean;
}

export interface TimerConfig {
  minutes: number;
  seconds: number;
  style: TimerStyle;
  sound: boolean;
}

export const NAME_PICKER_MODES: {
  value: NamePickerMode;
  label: string;
  description: string;
  emoji: string;
}[] = [
  {
    value: 'exclusion',
    label: 'Con esclusione',
    description: 'Ogni nome estratto esce dal paniere e non può uscire di nuovo.',
    emoji: '🎯',
  },
  {
    value: 'all',
    label: 'Sempre tutti nel paniere',
    description: 'Tutti i nomi restano disponibili: un nome può uscire più volte.',
    emoji: '♻️',
  },
];

export const NAME_PICKER_ANIMATIONS: {
  value: NamePickerAnimation;
  label: string;
  description: string;
  emoji: string;
}[] = [
  {
    value: 'wheel',
    label: 'Ruota della fortuna',
    description: 'La ruota gira e si ferma sul nome estratto.',
    emoji: '🎡',
  },
  {
    value: 'slot',
    label: 'Slot machine',
    description: 'I rulli scorrono e si fermano sul nome fortunato.',
    emoji: '🎰',
  },
  {
    value: 'cards',
    label: 'Carte mescolate',
    description: 'Le carte si mescolano e si girano sul nome scelto.',
    emoji: '🃏',
  },
];

export const TIMER_STYLES: {
  value: TimerStyle;
  label: string;
  description: string;
  emoji: string;
}[] = [
  {
    value: 'ring',
    label: 'Anello magico',
    description: 'Un anello luminoso che si svuota.',
    emoji: '💫',
  },
  {
    value: 'hourglass',
    label: 'Clessidra',
    description: 'La sabbia scorre fino all’ultimo secondo.',
    emoji: '⏳',
  },
  {
    value: 'rocket',
    label: 'Razzo',
    description: 'Il razzo corre verso il traguardo.',
    emoji: '🚀',
  },
];

export const DEFAULT_NAME_PICKER_CONFIG: NamePickerConfig = {
  classId: '',
  mode: 'exclusion',
  animation: 'wheel',
  sound: true,
};

export const DEFAULT_TIMER_CONFIG: TimerConfig = {
  minutes: 5,
  seconds: 0,
  style: 'ring',
  sound: true,
};

export function isNamePickerMode(value: unknown): value is NamePickerMode {
  return value === 'exclusion' || value === 'all';
}

export function isNamePickerAnimation(value: unknown): value is NamePickerAnimation {
  return value === 'wheel' || value === 'slot' || value === 'cards';
}

export function isTimerStyle(value: unknown): value is TimerStyle {
  return value === 'ring' || value === 'hourglass' || value === 'rocket';
}
