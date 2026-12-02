import { randomUUID } from 'node:crypto'
import type { ActivityDefinition } from '../shared/schema'
import { db } from './db'

export function seedIfEmpty(): void {
  const { n } = db.prepare('SELECT COUNT(*) AS n FROM activities').get() as { n: number }
  if (n > 0) return

  const stamp = new Date().toISOString()

  const samples: ActivityDefinition[] = [
    {
      id: randomUUID(),
      authorId: 'local',
      createdAt: stamp,
      updatedAt: stamp,
      layout: { colsSpan: 1, rowsSpan: 1 },
      metadata: {
        title: 'Addizioni entro il 20',
        subject: 'matematica',
        grade: [1, 2],
        tags: ['addizioni', 'calcolo'],
        isPublished: true,
      },
      payload: {
        type: 'arithmetic_grid',
        config: {
          instruction: 'Calcola in riga:',
          operation: 'add',
          minVal: 1,
          maxVal: 20,
          count: 8,
          columns: 2,
          showSquaredGrid: true,
          seed: 12345,
        },
      },
    },
    {
      id: randomUUID(),
      authorId: 'local',
      createdAt: stamp,
      updatedAt: stamp,
      layout: { colsSpan: 2, rowsSpan: 1 },
      metadata: {
        title: 'Sottrazioni entro il 100',
        subject: 'matematica',
        grade: [2, 3],
        tags: ['sottrazioni'],
        isPublished: true,
      },
      payload: {
        type: 'arithmetic_grid',
        config: {
          instruction: 'Calcola in colonna:',
          operation: 'sub',
          minVal: 1,
          maxVal: 100,
          count: 10,
          columns: 3,
          showSquaredGrid: true,
          seed: 67890,
        },
      },
    },
    {
      id: randomUUID(),
      authorId: 'local',
      createdAt: stamp,
      updatedAt: stamp,
      layout: { colsSpan: 2, rowsSpan: 2 },
      metadata: {
        title: 'Tabelline miste',
        subject: 'matematica',
        grade: [3, 4, 5],
        tags: ['tabelline', 'moltiplicazioni'],
        isPublished: true,
      },
      payload: {
        type: 'arithmetic_grid',
        config: {
          instruction: 'Risolvi le moltiplicazioni:',
          operation: 'mul',
          minVal: 2,
          maxVal: 10,
          count: 12,
          columns: 4,
          showSquaredGrid: true,
          seed: 24680,
        },
      },
    },
  ]

  const insert = db.prepare(
    'INSERT INTO activities (id, title, subject, isPublished, data, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
  )

  const transaction = db.transaction((items: ActivityDefinition[]) => {
    for (const activity of items) {
      insert.run(
        activity.id,
        activity.metadata.title,
        activity.metadata.subject,
        activity.metadata.isPublished ? 1 : 0,
        JSON.stringify(activity),
        activity.createdAt,
        activity.updatedAt,
      )
    }
  })

  transaction(samples)
}

function getSetting(key: string): string | undefined {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key) as
    | { value: string }
    | undefined
  return row?.value
}

function setSetting(key: string, value: string): void {
  db.prepare(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
  ).run(key, value)
}

export function seedExtraSamples(): void {
  if (getSetting('seed_extra_v1') === 'done') return

  const stamp = new Date().toISOString()

  const samples: ActivityDefinition[] = [
    {
      id: '11111111-1111-4111-8111-111111111111',
      authorId: 'local',
      createdAt: stamp,
      updatedAt: stamp,
      layout: { colsSpan: 1, rowsSpan: 2 },
      metadata: {
        title: 'Collega operazioni e risultati',
        subject: 'matematica',
        grade: [1, 2],
        tags: ['addizioni', 'collegamenti'],
        isPublished: true,
      },
      payload: {
        type: 'matching',
        config: {
          instruction: 'Collega ogni operazione al suo risultato. Scrivi la lettera.',
          answerMode: 'free_text',
          leftTitle: 'Operazione',
          rightTitle: 'Risultato',
          pairs: [
            { id: 'm1', left: '2 + 3', right: '5' },
            { id: 'm2', left: '6 + 1', right: '7' },
            { id: 'm3', left: '4 + 4', right: '8' },
            { id: 'm4', left: '3 + 3', right: '6' },
          ],
          shuffleRight: true,
          seed: 42,
          showAnswerLines: true,
        },
      },
    },
    {
      id: '22222222-2222-4222-8222-222222222222',
      authorId: 'local',
      createdAt: stamp,
      updatedAt: stamp,
      layout: { colsSpan: 2, rowsSpan: 1 },
      metadata: {
        title: 'Il ciclo dell’acqua',
        subject: 'scienze',
        grade: [3, 4],
        tags: ['acqua', 'testo-bucato'],
        isPublished: true,
      },
      payload: {
        type: 'cloze',
        config: {
          instruction: 'Completa il testo con le parole del banco.',
          answerMode: 'free_text',
          text: "L'acqua evapora per il calore del ___. In alto si raffredda e forma le ___. Poi ricade sotto forma di ___.",
          showWordBank: true,
          wordBank: ['Sole', 'nuvole', 'pioggia'],
        },
      },
    },
    {
      id: '33333333-3333-4333-8333-333333333333',
      authorId: 'local',
      createdAt: stamp,
      updatedAt: stamp,
      layout: { colsSpan: 1, rowsSpan: 1 },
      metadata: {
        title: 'Vero o falso sui numeri',
        subject: 'matematica',
        grade: [1, 2],
        tags: ['numeri', 'vero-falso'],
        isPublished: true,
      },
      payload: {
        type: 'true_false',
        config: {
          instruction: 'Scrivi V se l’affermazione è vera, F se è falsa.',
          answerMode: 'free_text',
          statements: [
            { id: 'tf1', text: 'Il numero 7 è pari.', answer: 'false' },
            { id: 'tf2', text: '10 è maggiore di 6.', answer: 'true' },
            { id: 'tf3', text: 'La somma di 2 e 3 è 6.', answer: 'false' },
            { id: 'tf4', text: 'Il doppio di 4 è 8.', answer: 'true' },
          ],
        },
      },
    },
    {
      id: '44444444-4444-4444-8444-444444444444',
      authorId: 'local',
      createdAt: stamp,
      updatedAt: stamp,
      layout: { colsSpan: 2, rowsSpan: 2 },
      metadata: {
        title: 'Domande di scienze',
        subject: 'scienze',
        grade: [3, 4, 5],
        tags: ['scienze', 'domande'],
        isPublished: true,
      },
      payload: {
        type: 'open_questions',
        config: {
          instruction: 'Rispondi alle domande con frasi complete.',
          answerMode: 'free_text',
          questions: [
            { id: 'q1', text: 'Quali sono i tre stati dell’acqua?', lines: 2 },
            { id: 'q2', text: 'Perché il ghiaccio galleggia sull’acqua?', lines: 2 },
            { id: 'q3', text: 'Descrivi il ciclo dell’acqua.', lines: 3 },
          ],
        },
      },
    },
  ]

  const insert = db.prepare(
    'INSERT OR IGNORE INTO activities (id, title, subject, isPublished, data, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
  )

  const transaction = db.transaction((items: ActivityDefinition[]) => {
    for (const activity of items) {
      insert.run(
        activity.id,
        activity.metadata.title,
        activity.metadata.subject,
        activity.metadata.isPublished ? 1 : 0,
        JSON.stringify(activity),
        activity.createdAt,
        activity.updatedAt,
      )
    }
    setSetting('seed_extra_v1', 'done')
  })

  transaction(samples)
}
