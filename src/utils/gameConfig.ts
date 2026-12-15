import type { EquivalenzaFamilyId } from '@/utils/generateEquivalenza';
import type { SelectedOptions } from '@/utils/generateOperation';

export interface EquivalenzeConfig {
  families: Record<EquivalenzaFamilyId, boolean>;
  includeSubmultiples: boolean;
  allowComma: boolean;
  showScale: boolean;
  interactiveMode: boolean;
  tableMode: boolean;
  enableSound: boolean;
  questionsCount: number;
  gameTimer: number;
  timerEnabled: boolean;
  digitalAnswer: boolean;
  challenge: boolean;
  differentOrder: boolean;
}

export interface OperazioniConfig {
  sectionEnabled: Record<keyof SelectedOptions, boolean>;
  selectedOptions: SelectedOptions;
  enableSound: boolean;
  operationsCount: number;
  digitalAnswer: boolean;
  gameTimer: number;
  challenge: boolean;
  differentOrder: boolean;
}

export interface TabellineConfig {
  tables: number[];
  enableSound: boolean;
  gameTimer: number;
  challenge: boolean;
  differentOrder: boolean;
}

export interface SommeConfig {
  amici: boolean;
  entroDieci: boolean;
  uguali: boolean;
  finoVenti: boolean;
  enableSound: boolean;
  gameTimer: number;
  challenge: boolean;
  differentOrder: boolean;
}

export interface ArmadioConfig {
  dotCount: number;
  enableSound: boolean;
  gameTimer: number;
  digitalAnswer: boolean;
  challenge: boolean;
  differentOrder: boolean;
}

export interface QuantitaOcchioConfig {
  dotCount: number;
}

export const QUANTITA_OCCHIO_OPTIONS = [5, 10, 20, 100] as const;

export const OPERAZIONI_SECTIONS = [
  'Addizioni',
  'Sottrazioni',
  'Moltiplicazioni',
  'Divisioni',
] as const;

export const OPERAZIONI_OPTIONS: Record<keyof SelectedOptions, { name: string; label: string }[]> =
  {
    Addizioni: [
      { name: 'Add10', label: 'Addizioni entro il 10' },
      { name: 'Add20', label: 'Addizioni entro il 20' },
      { name: 'Add100', label: 'Addizioni entro il 100' },
      { name: 'FirstAddendTens', label: 'Primo addendo solo decine tonde' },
      { name: 'SecondAddendTens', label: 'Secondo addendo solo decine tonde' },
      { name: 'ThreeAddends', label: 'Tre addendi' },
      { name: 'ThirdAddendTens', label: 'Terzo addendo solo decine tonde' },
    ],
    Sottrazioni: [
      { name: 'Sub10', label: 'Sottrazioni entro il 10' },
      { name: 'Sub20', label: 'Sottrazioni entro il 20' },
      { name: 'Sub100', label: 'Sottrazioni entro il 100' },
    ],
    Moltiplicazioni: [
      { name: 'MultTab', label: 'Moltiplicazioni entro le tabelline' },
      { name: 'MultNoCarry', label: 'Moltiplicazioni senza riporto' },
      { name: 'MultCarry', label: 'Moltiplicazioni con riporto' },
    ],
    Divisioni: [
      { name: 'DivTabelline', label: 'Divisioni delle tabelline' },
      { name: 'DivNoResto', label: 'Divisioni in riga senza resto' },
      { name: 'DivResto', label: 'Divisioni in riga con resto' },
      { name: 'DivRestoInt', label: 'Divisioni in riga con resto interno' },
    ],
  };

export const TABLE_OPTIONS = [2, 3, 4, 5, 6, 7, 8, 9];

export const DEFAULT_OPERAZIONI_CONFIG: OperazioniConfig = {
  sectionEnabled: {
    Addizioni: true,
    Sottrazioni: true,
    Moltiplicazioni: true,
    Divisioni: true,
  },
  selectedOptions: {
    Addizioni: [],
    Sottrazioni: [],
    Moltiplicazioni: [],
    Divisioni: [],
  },
  enableSound: false,
  operationsCount: 5,
  digitalAnswer: false,
  gameTimer: 10,
  challenge: false,
  differentOrder: false,
};

export const DEFAULT_TABELLINE_CONFIG: TabellineConfig = {
  tables: [...TABLE_OPTIONS],
  enableSound: false,
  gameTimer: 10,
  challenge: false,
  differentOrder: false,
};

export const DEFAULT_SOMME_CONFIG: SommeConfig = {
  amici: true,
  entroDieci: true,
  uguali: true,
  finoVenti: true,
  enableSound: false,
  gameTimer: 10,
  challenge: false,
  differentOrder: false,
};

export const DEFAULT_ARMADIO_CONFIG: ArmadioConfig = {
  dotCount: 5,
  enableSound: false,
  gameTimer: 3,
  digitalAnswer: false,
  challenge: false,
  differentOrder: false,
};

export const DEFAULT_QUANTITA_OCCHIO_CONFIG: QuantitaOcchioConfig = {
  dotCount: 10,
};

export const DEFAULT_EQUIVALENZE_CONFIG: EquivalenzeConfig = {
  families: {
    numeri: true,
    lunghezza: true,
    massa: true,
    capacita: true,
  },
  includeSubmultiples: true,
  allowComma: false,
  showScale: true,
  interactiveMode: false,
  tableMode: false,
  enableSound: false,
  questionsCount: 10,
  gameTimer: 20,
  timerEnabled: true,
  digitalAnswer: false,
  challenge: false,
  differentOrder: false,
};

export function operazioniChildDisabled(
  config: OperazioniConfig,
  key: keyof SelectedOptions,
  optionName: string,
): boolean {
  if (!config.sectionEnabled[key]) return true;
  if (
    key === 'Addizioni' &&
    ['FirstAddendTens', 'SecondAddendTens', 'ThreeAddends', 'ThirdAddendTens'].includes(optionName)
  ) {
    return !config.selectedOptions.Addizioni.includes('Add100');
  }
  return false;
}
