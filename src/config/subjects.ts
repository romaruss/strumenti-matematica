import type { Subject } from '@shared/schema'

export interface SubjectOption {
  value: Subject
  label: string
  emoji: string
  gradient: string
  badge: string
}

export const SUBJECTS: SubjectOption[] = [
  {
    value: 'matematica',
    label: 'Matematica',
    emoji: '🔢',
    gradient: 'from-fun-blue to-brand-500',
    badge: 'bg-fun-blue/15 text-fun-blue',
  },
  {
    value: 'italiano',
    label: 'Italiano',
    emoji: '📖',
    gradient: 'from-fun-pink to-fun-purple',
    badge: 'bg-fun-pink/15 text-fun-pink',
  },
  {
    value: 'storia',
    label: 'Storia',
    emoji: '🏛️',
    gradient: 'from-fun-amber to-fun-orange',
    badge: 'bg-fun-amber/15 text-fun-amber',
  },
  {
    value: 'geografia',
    label: 'Geografia',
    emoji: '🌍',
    gradient: 'from-fun-green to-fun-teal',
    badge: 'bg-fun-green/15 text-fun-green',
  },
  {
    value: 'scienze',
    label: 'Scienze',
    emoji: '🔬',
    gradient: 'from-fun-teal to-brand-500',
    badge: 'bg-fun-teal/15 text-fun-teal',
  },
  {
    value: 'inglese',
    label: 'Inglese',
    emoji: '🇬🇧',
    gradient: 'from-fun-purple to-brand-500',
    badge: 'bg-fun-purple/15 text-fun-purple',
  },
  {
    value: 'coding',
    label: 'Coding',
    emoji: '💻',
    gradient: 'from-slate-500 to-brand-500',
    badge: 'bg-slate-100 text-slate-600',
  },
  {
    value: 'logica',
    label: 'Logica',
    emoji: '🧩',
    gradient: 'from-fun-orange to-fun-red',
    badge: 'bg-fun-orange/15 text-fun-orange',
  },
  {
    value: 'altro',
    label: 'Altro',
    emoji: '✨',
    gradient: 'from-brand-400 to-fun-pink',
    badge: 'bg-brand-100 text-brand-700',
  },
]

export const MENU_SUBJECTS = SUBJECTS.slice(0, 6)

export const SUBJECT_LABELS = Object.fromEntries(
  SUBJECTS.map((subject) => [subject.value, subject.label]),
) as Record<Subject, string>

export const GRADE_OPTIONS = [1, 2, 3, 4, 5]

export function subjectLabel(subject: Subject): string {
  return SUBJECT_LABELS[subject]
}

export function gradeLabel(grades: number[]): string {
  if (grades.length === 0) return 'Tutte le classi'
  const labels = [...grades].sort((a, b) => a - b).map((grade) => `${grade}ª`)
  return labels.length === 1 ? `Classe ${labels[0]}` : `Classi ${labels.join(', ')}`
}
