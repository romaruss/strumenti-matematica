export interface ToolDefinition {
  to: string;
  emoji: string;
  title: string;
  description: string;
  color: string;
  requiresClass?: boolean;
}

export const TOOLS: ToolDefinition[] = [
  {
    to: '/estrazione-nomi',
    emoji: '🎲',
    title: 'Estrazione nomi',
    description: 'Sorteggia un alunno con ruota, slot machine o carte mescolate.',
    color: 'from-fun-pink to-fun-purple',
    requiresClass: true,
  },
  {
    to: '/timer',
    emoji: '⏱️',
    title: 'Timer di classe',
    description: 'Imposta il tempo e scegli tra anello, clessidra o razzo.',
    color: 'from-fun-teal to-brand-500',
  },
  {
    to: '/lavagna',
    emoji: '🖍️',
    title: 'Lavagna interattiva',
    description: 'Disegna, scrivi, inserisci immagini e organizza lezioni su pagine infinite.',
    color: 'from-fun-amber to-fun-pink',
  },
];
