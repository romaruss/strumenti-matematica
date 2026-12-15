import type { Subject } from '@shared/schema';
import { CATALOG_GAMES } from './catalogGames';
import { subjectGradient } from './subjects';

export interface GameDefinition {
  to: string;
  emoji: string;
  title: string;
  description: string;
  color: string;
  subject: Subject;
  grade: [number, ...number[]];
}

const catalogGames: GameDefinition[] = CATALOG_GAMES.map((game) => ({
  to: `/gioco/${game.slug}`,
  emoji: game.emoji,
  title: game.title,
  description: game.description,
  color: subjectGradient(game.subject),
  subject: game.subject,
  grade: game.grade,
}));

export const GAMES: GameDefinition[] = [
  {
    to: '/operazioni',
    emoji: '🔢',
    title: 'Operazioni',
    description: 'Addizioni, sottrazioni, moltiplicazioni e divisioni a tempo.',
    color: 'from-fun-blue to-brand-500',
    subject: 'matematica',
    grade: [1, 2, 3, 4, 5],
  },
  {
    to: '/equivalenze',
    emoji: '📏',
    title: 'Equivalenze',
    description: 'Converti misure con scala, virgola, tabella e modalità interattiva.',
    color: 'from-fun-teal to-brand-500',
    subject: 'matematica',
    grade: [3, 4, 5],
  },
  {
    to: '/armadio-100',
    emoji: '🎯',
    title: 'Armadio del 100',
    description: 'Estrai i numeri nascosti nella griglia del 100.',
    color: 'from-fun-green to-fun-teal',
    subject: 'matematica',
    grade: [1, 2],
  },
  {
    to: '/tabelline',
    emoji: '✖️',
    title: 'Tabelline',
    description: 'Allena le tabelline dal 2 al 9.',
    color: 'from-fun-pink to-fun-purple',
    subject: 'matematica',
    grade: [2, 3, 4, 5],
  },
  {
    to: '/somme',
    emoji: '➕',
    title: 'Somme a memoria',
    description: 'Amici del 10, numeri uguali e somme entro il 20.',
    color: 'from-fun-amber to-fun-orange',
    subject: 'matematica',
    grade: [1, 2],
  },
  {
    to: '/quantita-a-occhio',
    emoji: '👀',
    title: 'Quantità a occhio',
    description: 'Osserva i pallini e colora quelli che vuoi con un clic o un rettangolo.',
    color: 'from-fun-teal to-fun-green',
    subject: 'matematica',
    grade: [1, 2, 3, 4, 5],
  },
  {
    to: '/problemi-visivi',
    emoji: '🧮',
    title: 'Problemi visivi',
    description: 'Genera schede di problemi matematici illustrati e stampabili.',
    color: 'from-fun-blue to-fun-teal',
    subject: 'matematica',
    grade: [1, 2, 3, 4, 5],
  },
  {
    to: '/verbi-coniugazione',
    emoji: '✍️',
    title: 'Coniuga il verbo',
    description: 'Scrivi la forma corretta al modo, tempo e persona indicati.',
    color: 'from-fun-pink to-fun-purple',
    subject: 'italiano',
    grade: [3, 4, 5],
  },
  {
    to: '/verbi-forma',
    emoji: '✅',
    title: 'Trova la forma',
    description: 'Scegli la coniugazione corretta tra le opzioni.',
    color: 'from-fun-purple to-brand-500',
    subject: 'italiano',
    grade: [3, 4, 5],
  },
  {
    to: '/verbi-caratteristiche',
    emoji: '🔎',
    title: 'Indovina le caratteristiche',
    description: 'Leggi la forma verbale e riconosci modo, tempo, persona e coniugazione.',
    color: 'from-fun-teal to-fun-green',
    subject: 'italiano',
    grade: [3, 4, 5],
  },
  {
    to: '/calendario-avvento',
    emoji: '🎄',
    title: "Calendario dell'Avvento",
    description:
      '24 casette con sfide di italiano, matematica, geografia, inglese, storia, scienze e musica.',
    color: 'from-fun-red to-fun-amber',
    subject: 'tema',
    grade: [1, 2, 3, 4, 5],
  },
  ...catalogGames,
];
