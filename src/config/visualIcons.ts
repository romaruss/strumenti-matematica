export type VisualTheme = 'casa' | 'spesa' | 'bar' | 'scuola'

export type IconFill = 'none' | 'soft' | 'mid' | 'dark'

export type IconShape =
  | {
      type: 'rect'
      x: number
      y: number
      w: number
      h: number
      rx?: number
      fill?: IconFill
    }
  | { type: 'circle'; cx: number; cy: number; r: number; fill?: IconFill }
  | { type: 'ellipse'; cx: number; cy: number; rx: number; ry: number; fill?: IconFill }
  | { type: 'line'; x1: number; y1: number; x2: number; y2: number }
  | { type: 'polyline'; points: string; closed?: boolean; fill?: IconFill }
  | { type: 'path'; d: string; fill?: IconFill }

export interface VisualIconDefinition {
  name: string
  label: string
  plural: string
  category: 'arredi' | 'elettrodomestici' | 'alimentari' | 'stoviglie' | 'cancelleria'
  shapes: IconShape[]
}

export const VISUAL_ICONS: Record<string, VisualIconDefinition> = {
  tavolo: {
    name: 'tavolo',
    label: 'tavolo',
    plural: 'tavoli',
    category: 'arredi',
    shapes: [
      { type: 'rect', x: 6, y: 13, w: 28, h: 5, rx: 2, fill: 'soft' },
      { type: 'line', x1: 11, y1: 18, x2: 9, y2: 33 },
      { type: 'line', x1: 29, y1: 18, x2: 31, y2: 33 },
      { type: 'line', x1: 11, y1: 28, x2: 29, y2: 28 },
    ],
  },
  sedia: {
    name: 'sedia',
    label: 'sedia',
    plural: 'sedie',
    category: 'arredi',
    shapes: [
      { type: 'rect', x: 12, y: 6, w: 16, h: 18, rx: 3, fill: 'soft' },
      { type: 'rect', x: 8, y: 22, w: 24, h: 5, rx: 2, fill: 'mid' },
      { type: 'line', x1: 11, y1: 27, x2: 10, y2: 34 },
      { type: 'line', x1: 29, y1: 27, x2: 30, y2: 34 },
    ],
  },
  lampada: {
    name: 'lampada',
    label: 'lampada',
    plural: 'lampade',
    category: 'arredi',
    shapes: [
      { type: 'polyline', points: '15,8 25,8 31,21 9,21', closed: true, fill: 'soft' },
      { type: 'line', x1: 20, y1: 21, x2: 20, y2: 32 },
      { type: 'ellipse', cx: 20, cy: 33, rx: 8, ry: 2.5, fill: 'mid' },
      { type: 'line', x1: 20, y1: 4, x2: 20, y2: 8 },
    ],
  },
  libro: {
    name: 'libro',
    label: 'libro',
    plural: 'libri',
    category: 'arredi',
    shapes: [
      { type: 'rect', x: 8, y: 7, w: 24, h: 26, rx: 2, fill: 'soft' },
      { type: 'line', x1: 14, y1: 7, x2: 14, y2: 33 },
      { type: 'line', x1: 18, y1: 13, x2: 28, y2: 13 },
      { type: 'line', x1: 18, y1: 18, x2: 27, y2: 18 },
      { type: 'line', x1: 18, y1: 23, x2: 25, y2: 23 },
    ],
  },
  orologio: {
    name: 'orologio',
    label: 'orologio',
    plural: 'orologi',
    category: 'arredi',
    shapes: [
      { type: 'circle', cx: 20, cy: 20, r: 14, fill: 'soft' },
      { type: 'circle', cx: 20, cy: 20, r: 10 },
      { type: 'line', x1: 20, y1: 20, x2: 20, y2: 13 },
      { type: 'line', x1: 20, y1: 20, x2: 26, y2: 23 },
      { type: 'circle', cx: 20, cy: 20, r: 1.5, fill: 'dark' },
    ],
  },
  divano: {
    name: 'divano',
    label: 'divano',
    plural: 'divani',
    category: 'arredi',
    shapes: [
      { type: 'rect', x: 7, y: 17, w: 26, h: 12, rx: 4, fill: 'soft' },
      { type: 'rect', x: 9, y: 9, w: 22, h: 11, rx: 4, fill: 'mid' },
      { type: 'rect', x: 4, y: 19, w: 6, h: 10, rx: 3, fill: 'soft' },
      { type: 'rect', x: 30, y: 19, w: 6, h: 10, rx: 3, fill: 'soft' },
      { type: 'line', x1: 10, y1: 29, x2: 10, y2: 34 },
      { type: 'line', x1: 30, y1: 29, x2: 30, y2: 34 },
    ],
  },
  frigorifero: {
    name: 'frigorifero',
    label: 'frigorifero',
    plural: 'frigoriferi',
    category: 'elettrodomestici',
    shapes: [
      { type: 'rect', x: 11, y: 4, w: 18, h: 32, rx: 3, fill: 'soft' },
      { type: 'line', x1: 11, y1: 16, x2: 29, y2: 16 },
      { type: 'line', x1: 15, y1: 9, x2: 15, y2: 13 },
      { type: 'line', x1: 15, y1: 21, x2: 15, y2: 27 },
      { type: 'circle', cx: 25, cy: 9, r: 1.5, fill: 'dark' },
    ],
  },
  forno: {
    name: 'forno',
    label: 'forno',
    plural: 'forni',
    category: 'elettrodomestici',
    shapes: [
      { type: 'rect', x: 7, y: 8, w: 26, h: 25, rx: 3, fill: 'soft' },
      { type: 'line', x1: 7, y1: 16, x2: 33, y2: 16 },
      { type: 'circle', cx: 12, cy: 12, r: 1.8, fill: 'mid' },
      { type: 'circle', cx: 18, cy: 12, r: 1.8, fill: 'mid' },
      { type: 'rect', x: 11, y: 20, w: 18, h: 9, rx: 1.5, fill: 'none' },
      { type: 'line', x1: 11, y1: 24.5, x2: 29, y2: 24.5 },
    ],
  },
  tv: {
    name: 'tv',
    label: 'televisore',
    plural: 'televisori',
    category: 'elettrodomestici',
    shapes: [
      { type: 'rect', x: 5, y: 7, w: 30, h: 20, rx: 3, fill: 'soft' },
      { type: 'rect', x: 8, y: 10, w: 24, h: 14, rx: 1.5, fill: 'dark' },
      { type: 'line', x1: 20, y1: 27, x2: 20, y2: 32 },
      { type: 'line', x1: 13, y1: 34, x2: 27, y2: 34 },
    ],
  },
  lavatrice: {
    name: 'lavatrice',
    label: 'lavatrice',
    plural: 'lavatrici',
    category: 'elettrodomestici',
    shapes: [
      { type: 'rect', x: 7, y: 5, w: 26, h: 30, rx: 3, fill: 'soft' },
      { type: 'line', x1: 7, y1: 12, x2: 33, y2: 12 },
      { type: 'circle', cx: 12, cy: 8.5, r: 1.5, fill: 'mid' },
      { type: 'circle', cx: 18, cy: 8.5, r: 1.5, fill: 'mid' },
      { type: 'circle', cx: 20, cy: 23, r: 7.5, fill: 'none' },
      { type: 'circle', cx: 20, cy: 23, r: 3.5, fill: 'mid' },
    ],
  },
  tostapane: {
    name: 'tostapane',
    label: 'tostapane',
    plural: 'tostapane',
    category: 'elettrodomestici',
    shapes: [
      { type: 'rect', x: 7, y: 15, w: 26, h: 16, rx: 4, fill: 'soft' },
      { type: 'path', d: 'M13 15 L13 9 Q13 7 15 7 L17 7 Q19 7 19 9 L19 15' },
      { type: 'path', d: 'M22 15 L22 9 Q22 7 24 7 L26 7 Q28 7 28 9 L28 15' },
      { type: 'line', x1: 10, y1: 27, x2: 30, y2: 27 },
      { type: 'line', x1: 30, y1: 20, x2: 34, y2: 20 },
    ],
  },
  mela: {
    name: 'mela',
    label: 'mela',
    plural: 'mele',
    category: 'alimentari',
    shapes: [
      {
        type: 'path',
        d: 'M20 13 C14 7 6 12 8 21 C10 31 15 35 20 31 C25 35 30 31 32 21 C34 12 26 7 20 13 Z',
        fill: 'soft',
      },
      { type: 'line', x1: 20, y1: 12, x2: 21, y2: 6 },
      { type: 'path', d: 'M21 8 C25 4 30 5 31 9 C27 12 23 11 21 8 Z', fill: 'mid' },
    ],
  },
  banana: {
    name: 'banana',
    label: 'banana',
    plural: 'banane',
    category: 'alimentari',
    shapes: [
      {
        type: 'path',
        d: 'M10 9 C6 18 10 29 21 33 C29 36 35 31 36 24 C33 29 27 30 21 27 C14 24 12 17 15 10 Z',
        fill: 'soft',
      },
      { type: 'path', d: 'M15 12 C14 20 18 26 25 29' },
      { type: 'line', x1: 10, y1: 9, x2: 8, y2: 6 },
      { type: 'line', x1: 36, y1: 24, x2: 38, y2: 22 },
    ],
  },
  pane: {
    name: 'pane',
    label: 'pane',
    plural: 'pani',
    category: 'alimentari',
    shapes: [
      {
        type: 'path',
        d: 'M8 25 C6 15 12 8 20 8 C28 8 34 15 32 25 L31 32 L9 32 Z',
        fill: 'soft',
      },
      { type: 'line', x1: 15, y1: 13, x2: 13, y2: 21 },
      { type: 'line', x1: 21, y1: 12, x2: 19, y2: 20 },
      { type: 'line', x1: 27, y1: 14, x2: 25, y2: 22 },
    ],
  },
  latte: {
    name: 'latte',
    label: 'cartone di latte',
    plural: 'cartoni di latte',
    category: 'alimentari',
    shapes: [
      {
        type: 'polyline',
        points: '13,10 20,4 27,10 30,17 30,34 10,34 10,17',
        closed: true,
        fill: 'soft',
      },
      { type: 'line', x1: 10, y1: 17, x2: 30, y2: 17 },
      { type: 'rect', x: 14, y: 22, w: 12, h: 7, rx: 1.5, fill: 'mid' },
    ],
  },
  carota: {
    name: 'carota',
    label: 'carota',
    plural: 'carote',
    category: 'alimentari',
    shapes: [
      {
        type: 'path',
        d: 'M20 36 L12 15 C15 10 25 10 28 15 Z',
        fill: 'soft',
      },
      { type: 'line', x1: 17, y1: 11, x2: 14, y2: 5 },
      { type: 'line', x1: 20, y1: 10, x2: 20, y2: 3 },
      { type: 'line', x1: 23, y1: 11, x2: 26, y2: 5 },
      { type: 'line', x1: 16, y1: 19, x2: 24, y2: 19 },
    ],
  },
  formaggio: {
    name: 'formaggio',
    label: 'formaggio',
    plural: 'formaggi',
    category: 'alimentari',
    shapes: [
      {
        type: 'polyline',
        points: '6,28 18,7 34,16 34,28',
        closed: true,
        fill: 'soft',
      },
      { type: 'line', x1: 6, y1: 28, x2: 34, y2: 28 },
      { type: 'circle', cx: 20, cy: 20, r: 2.5, fill: 'none' },
      { type: 'circle', cx: 27, cy: 24, r: 1.8, fill: 'none' },
      { type: 'circle', cx: 14, cy: 24, r: 1.5, fill: 'none' },
    ],
  },
  biscotto: {
    name: 'biscotto',
    label: 'biscotto',
    plural: 'biscotti',
    category: 'alimentari',
    shapes: [
      { type: 'circle', cx: 20, cy: 20, r: 14, fill: 'soft' },
      { type: 'circle', cx: 15, cy: 15, r: 2, fill: 'mid' },
      { type: 'circle', cx: 24, cy: 16, r: 1.6, fill: 'mid' },
      { type: 'circle', cx: 20, cy: 24, r: 2.2, fill: 'mid' },
      { type: 'circle', cx: 27, cy: 25, r: 1.3, fill: 'mid' },
      { type: 'circle', cx: 14, cy: 25, r: 1.3, fill: 'mid' },
    ],
  },
  bottiglia: {
    name: 'bottiglia',
    label: 'bottiglia',
    plural: 'bottiglie',
    category: 'stoviglie',
    shapes: [
      {
        type: 'path',
        d: 'M16 5 H24 V13 C28 16 29 20 29 25 V35 H11 V25 C11 20 12 16 16 13 Z',
        fill: 'soft',
      },
      { type: 'rect', x: 15, y: 3, w: 10, h: 4, rx: 1, fill: 'mid' },
      { type: 'rect', x: 14, y: 21, w: 12, h: 7, rx: 1.5, fill: 'mid' },
      { type: 'line', x1: 11, y1: 16, x2: 29, y2: 16 },
    ],
  },
  piatto: {
    name: 'piatto',
    label: 'piatto',
    plural: 'piatti',
    category: 'stoviglie',
    shapes: [
      { type: 'circle', cx: 20, cy: 20, r: 15, fill: 'soft' },
      { type: 'circle', cx: 20, cy: 20, r: 10, fill: 'none' },
      { type: 'circle', cx: 20, cy: 20, r: 3, fill: 'mid' },
    ],
  },
  bicchiere: {
    name: 'bicchiere',
    label: 'bicchiere',
    plural: 'bicchieri',
    category: 'stoviglie',
    shapes: [
      {
        type: 'polyline',
        points: '12,6 28,6 26,34 14,34',
        closed: true,
        fill: 'soft',
      },
      { type: 'line', x1: 13, y1: 14, x2: 27, y2: 14 },
      { type: 'line', x1: 18, y1: 20, x2: 21, y2: 20 },
    ],
  },
  tazza: {
    name: 'tazza',
    label: 'tazza',
    plural: 'tazze',
    category: 'stoviglie',
    shapes: [
      {
        type: 'path',
        d: 'M10 12 H27 V24 C27 30 22 33 18 33 C14 33 10 30 10 24 Z',
        fill: 'soft',
      },
      { type: 'path', d: 'M27 15 C35 15 35 26 27 26' },
      { type: 'line', x1: 7, y1: 12, x2: 30, y2: 12 },
      { type: 'path', d: 'M16 8 C14 6 18 5 16 3' },
      { type: 'path', d: 'M22 8 C20 6 24 5 22 3' },
    ],
  },
  forchetta: {
    name: 'forchetta',
    label: 'forchetta',
    plural: 'forchette',
    category: 'stoviglie',
    shapes: [
      { type: 'line', x1: 20, y1: 17, x2: 20, y2: 35 },
      { type: 'line', x1: 14, y1: 5, x2: 14, y2: 14 },
      { type: 'line', x1: 20, y1: 5, x2: 20, y2: 14 },
      { type: 'line', x1: 26, y1: 5, x2: 26, y2: 14 },
      { type: 'path', d: 'M14 14 C14 18 26 18 26 14' },
    ],
  },
  cucchiaio: {
    name: 'cucchiaio',
    label: 'cucchiaio',
    plural: 'cucchiai',
    category: 'stoviglie',
    shapes: [
      { type: 'ellipse', cx: 20, cy: 12, rx: 6, ry: 9, fill: 'soft' },
      { type: 'line', x1: 20, y1: 21, x2: 20, y2: 35 },
      { type: 'line', x1: 17, y1: 8, x2: 17, y2: 15 },
    ],
  },
  matita: {
    name: 'matita',
    label: 'matita',
    plural: 'matite',
    category: 'cancelleria',
    shapes: [
      {
        type: 'polyline',
        points: '8,30 11,20 26,5 34,13 19,28',
        closed: true,
        fill: 'soft',
      },
      { type: 'line', x1: 11, y1: 20, x2: 19, y2: 28 },
      { type: 'line', x1: 8, y1: 30, x2: 6, y2: 34 },
      { type: 'line', x1: 26, y1: 5, x2: 34, y2: 13 },
    ],
  },
  penna: {
    name: 'penna',
    label: 'penna',
    plural: 'penne',
    category: 'cancelleria',
    shapes: [
      {
        type: 'polyline',
        points: '10,32 13,22 27,8 33,14 19,28',
        closed: true,
        fill: 'soft',
      },
      { type: 'line', x1: 13, y1: 22, x2: 19, y2: 28 },
      { type: 'line', x1: 10, y1: 32, x2: 8, y2: 35 },
      { type: 'line', x1: 27, y1: 8, x2: 33, y2: 14 },
    ],
  },
  quaderno: {
    name: 'quaderno',
    label: 'quaderno',
    plural: 'quaderni',
    category: 'cancelleria',
    shapes: [
      { type: 'rect', x: 8, y: 5, w: 24, h: 30, rx: 2, fill: 'soft' },
      { type: 'line', x1: 13, y1: 5, x2: 13, y2: 35 },
      { type: 'circle', cx: 10.5, cy: 11, r: 1.2, fill: 'mid' },
      { type: 'circle', cx: 10.5, cy: 18, r: 1.2, fill: 'mid' },
      { type: 'circle', cx: 10.5, cy: 25, r: 1.2, fill: 'mid' },
      { type: 'line', x1: 18, y1: 13, x2: 28, y2: 13 },
      { type: 'line', x1: 18, y1: 20, x2: 28, y2: 20 },
    ],
  },
  gomma: {
    name: 'gomma',
    label: 'gomma',
    plural: 'gomme',
    category: 'cancelleria',
    shapes: [
      { type: 'rect', x: 9, y: 14, w: 22, h: 12, rx: 3, fill: 'soft' },
      { type: 'line', x1: 9, y1: 20, x2: 31, y2: 20 },
      { type: 'line', x1: 16, y1: 14, x2: 16, y2: 26 },
      { type: 'path', d: 'M9 26 L9 31 L31 31 L31 26' },
    ],
  },
  righello: {
    name: 'righello',
    label: 'righello',
    plural: 'righelli',
    category: 'cancelleria',
    shapes: [
      { type: 'rect', x: 4, y: 13, w: 32, h: 14, rx: 2, fill: 'soft' },
      { type: 'line', x1: 9, y1: 13, x2: 9, y2: 20 },
      { type: 'line', x1: 14, y1: 13, x2: 14, y2: 18 },
      { type: 'line', x1: 19, y1: 13, x2: 19, y2: 20 },
      { type: 'line', x1: 24, y1: 13, x2: 24, y2: 18 },
      { type: 'line', x1: 29, y1: 13, x2: 29, y2: 20 },
    ],
  },
  forbici: {
    name: 'forbici',
    label: 'paio di forbici',
    plural: 'paia di forbici',
    category: 'cancelleria',
    shapes: [
      { type: 'circle', cx: 12, cy: 28, r: 5, fill: 'none' },
      { type: 'circle', cx: 28, cy: 28, r: 5, fill: 'none' },
      { type: 'line', x1: 15, y1: 24, x2: 30, y2: 5 },
      { type: 'line', x1: 25, y1: 24, x2: 10, y2: 5 },
      { type: 'circle', cx: 20, cy: 20, r: 1.5, fill: 'mid' },
    ],
  },
}

export interface VisualThemeDefinition {
  label: string
  place: string
  iconNames: string[]
  containerSingular: string
  containerPlural: string
  ownerA: string
  ownerB: string
}

export const VISUAL_THEMES: Record<VisualTheme, VisualThemeDefinition> = {
  casa: {
    label: 'Casa',
    place: 'in casa',
    iconNames: ['lampada', 'sedia', 'libro', 'orologio', 'frigorifero', 'tv', 'piatto', 'tazza'],
    containerSingular: 'scatola',
    containerPlural: 'scatole',
    ownerA: 'Luca',
    ownerB: 'Sara',
  },
  spesa: {
    label: 'Spesa',
    place: 'al supermercato',
    iconNames: ['mela', 'banana', 'pane', 'latte', 'carota', 'formaggio', 'biscotto', 'bottiglia'],
    containerSingular: 'sacchetto',
    containerPlural: 'sacchetti',
    ownerA: 'Anna',
    ownerB: 'Marco',
  },
  bar: {
    label: 'Bar',
    place: 'al bar',
    iconNames: ['tazza', 'biscotto', 'bottiglia', 'piatto', 'bicchiere', 'mela'],
    containerSingular: 'vassoio',
    containerPlural: 'vassoi',
    ownerA: 'Giulia',
    ownerB: 'Paolo',
  },
  scuola: {
    label: 'Scuola',
    place: 'in classe',
    iconNames: ['matita', 'penna', 'quaderno', 'gomma', 'righello', 'forbici'],
    containerSingular: 'astuccio',
    containerPlural: 'astucci',
    ownerA: 'Elena',
    ownerB: 'Tommaso',
  },
}

export const VISUAL_THEME_OPTIONS = (
  Object.entries(VISUAL_THEMES) as [VisualTheme, VisualThemeDefinition][]
).map(([value, definition]) => ({
  value,
  label: definition.label,
}))

export const FEMININE_ICON_NAMES = new Set([
  'mela',
  'banana',
  'carota',
  'bottiglia',
  'tazza',
  'forchetta',
  'matita',
  'penna',
  'gomma',
  'forbici',
  'sedia',
  'lampada',
  'lavatrice',
])

export function getVisualIcon(name: string): VisualIconDefinition {
  return VISUAL_ICONS[name] ?? VISUAL_ICONS.mela
}

export function isFeminineIcon(name: string): boolean {
  return FEMININE_ICON_NAMES.has(name)
}

export const ICON_FILLS: Record<IconFill, string> = {
  none: 'none',
  soft: '#e7e5e4',
  mid: '#d6d3d1',
  dark: '#57534e',
}
