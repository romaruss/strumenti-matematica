import { z } from 'zod'

export const SubjectSchema = z.enum([
  'matematica',
  'italiano',
  'storia',
  'geografia',
  'scienze',
  'inglese',
  'coding',
  'logica',
  'tema',
  'altro',
])

export const GradeSchema = z.number().int().min(1).max(5)

export const ActivityLayoutSchema = z.object({
  colsSpan: z.union([z.literal(1), z.literal(2)]),
  rowsSpan: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
})

export const ActivityMetadataSchema = z.object({
  title: z.string().min(3).max(80),
  subject: SubjectSchema,
  grade: z.array(GradeSchema).min(1),
  tags: z.array(z.string()).default([]),
  isPublished: z.boolean().default(false),
})

export const AnswerModeSchema = z.enum(['free_text', 'auto']).default('free_text')

export const MatchingPairSchema = z.object({
  id: z.string().min(1),
  left: z.string().min(1).max(120),
  right: z.string().min(1).max(120),
})

export const MatchingConfigSchema = z.object({
  instruction: z
    .string()
    .default('Collega ogni elemento della colonna A alla corrispondenza nella colonna B. Scrivi la lettera.'),
  answerMode: AnswerModeSchema,
  leftTitle: z.string().default('Colonna A'),
  rightTitle: z.string().default('Colonna B'),
  pairs: z.array(MatchingPairSchema).min(1).max(12),
  shuffleRight: z.boolean().default(true),
  seed: z.number().int().optional(),
  showAnswerLines: z.boolean().default(true),
})

export const ClozeConfigSchema = z.object({
  instruction: z.string().default('Completa il testo inserendo le parole mancanti.'),
  answerMode: AnswerModeSchema,
  text: z.string().min(1).max(2000),
  showWordBank: z.boolean().default(false),
  wordBank: z.array(z.string()).default([]),
})

export const TrueFalseStatementSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1).max(300),
  answer: z.enum(['true', 'false']).optional(),
})

export const TrueFalseConfigSchema = z.object({
  instruction: z.string().default('Indica se le affermazioni sono vere (V) o false (F).'),
  answerMode: AnswerModeSchema,
  statements: z.array(TrueFalseStatementSchema).min(1).max(12),
})

export const OpenQuestionSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1).max(300),
  lines: z.number().int().min(1).max(6).default(2),
})

export const OpenQuestionsConfigSchema = z.object({
  instruction: z.string().default('Rispondi alle domande.'),
  answerMode: AnswerModeSchema,
  questions: z.array(OpenQuestionSchema).min(1).max(10),
})

export const CanvaDesignConfigSchema = z.object({
  assetId: z.string().uuid(),
  designId: z.string().min(1).max(200),
  title: z.string().min(1).max(120),
  format: z.enum(['png', 'pdf']),
  mimeType: z.string().min(1).max(120),
  page: z.number().int().min(1).default(1),
  totalPages: z.number().int().min(1).default(1),
  pdfAssetId: z.string().uuid().optional(),
  viewUrl: z.string().url().max(2000).optional(),
  editUrl: z.string().url().max(2000).optional(),
})

export const ActivityPayloadSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('arithmetic_grid'),
    config: z.object({
      instruction: z.string().default('Calcola in colonna o in riga:'),
      operation: z.enum(['add', 'sub', 'mul', 'div', 'mixed']),
      minVal: z.number().int().min(0),
      maxVal: z.number().int().max(10000),
      count: z.number().int().min(1).max(24),
      columns: z.number().int().min(1).max(4).default(2),
      showSquaredGrid: z.boolean().default(true),
      seed: z.number().int().optional(),
    }),
  }),
  z.object({
    type: z.literal('matching'),
    config: MatchingConfigSchema,
  }),
  z.object({
    type: z.literal('cloze'),
    config: ClozeConfigSchema,
  }),
  z.object({
    type: z.literal('true_false'),
    config: TrueFalseConfigSchema,
  }),
  z.object({
    type: z.literal('open_questions'),
    config: OpenQuestionsConfigSchema,
  }),
  z.object({
    type: z.literal('canva_design'),
    config: CanvaDesignConfigSchema,
  }),
  z.object({
    type: z.literal('word_problem'),
    config: z.object({
      instruction: z.string().default('Leggi con attenzione e risolvi:'),
      problemText: z.string().min(10).max(600),
      showDataBox: z.boolean().default(true),
      showOperationBox: z.boolean().default(true),
      showAnswerLine: z.boolean().default(true),
      gridLinesCount: z.number().int().min(2).max(12).default(5),
    }),
  }),
  z.object({
    type: z.literal('unplugged_coding'),
    config: z.object({
      instruction: z.string().default('Segui il percorso sul reticolo:'),
      gridSize: z.union([z.literal(4), z.literal(5), z.literal(6)]),
      startCell: z.object({ row: z.number(), col: z.number() }),
      arrows: z.array(z.enum(['UP', 'DOWN', 'LEFT', 'RIGHT'])).max(20),
      obstacles: z.array(z.object({ row: z.number(), col: z.number() })).default([]),
    }),
  }),
  z.object({
    type: z.literal('rich_text_box'),
    config: z.object({
      header: z.string().optional(),
      bodyMarkdown: z.string().min(1).max(1500),
      writingLines: z.number().int().min(0).max(15).default(0),
      borderStyle: z.enum(['solid', 'dashed', 'none']).default('solid'),
    }),
  }),
])

export const ActivityDefinitionSchema = z.object({
  id: z.string().uuid(),
  authorId: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  layout: ActivityLayoutSchema,
  metadata: ActivityMetadataSchema,
  payload: ActivityPayloadSchema,
})

export const ActivityInputSchema = ActivityDefinitionSchema.omit({
  id: true,
  authorId: true,
  createdAt: true,
  updatedAt: true,
})

export const PlacementSchema = z.object({
  activity: ActivityDefinitionSchema,
  row: z.number().int().min(0).max(3),
  col: z.union([z.literal(0), z.literal(1)]),
})

export const SheetPageSchema = z
  .object({
    placements: z.array(PlacementSchema).max(8),
  })
  .superRefine((page, ctx) => {
    const occupied = Array.from({ length: 4 }, () => [false, false])

    page.placements.forEach((placement, index) => {
      const { colsSpan, rowsSpan } = placement.activity.layout

      if (placement.col + colsSpan > 2 || placement.row + rowsSpan > 4) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Attività fuori dalla griglia A4',
          path: ['placements', index],
        })
        return
      }

      for (let r = placement.row; r < placement.row + rowsSpan; r++) {
        for (let c = placement.col; c < placement.col + colsSpan; c++) {
          if (occupied[r][c]) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: 'Attività sovrapposte nella griglia A4',
              path: ['placements', index],
            })
          }
          occupied[r][c] = true
        }
      }
    })
  })

export const SheetSchema = z.object({
  id: z.string().uuid(),
  authorId: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  title: z.string().min(3).max(120),
  subject: SubjectSchema.default('matematica'),
  grade: z.array(GradeSchema).min(1).default([1, 2, 3, 4, 5]),
  isPublished: z.boolean().default(true),
  pages: z.array(SheetPageSchema).min(1),
})

export const SheetInputSchema = SheetSchema.omit({
  id: true,
  authorId: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  isPublished: z.boolean().default(false),
})

export type Subject = z.infer<typeof SubjectSchema>
export type Grade = z.infer<typeof GradeSchema>
export type ActivityLayout = z.infer<typeof ActivityLayoutSchema>
export type ActivityMetadata = z.infer<typeof ActivityMetadataSchema>
export type ActivityPayload = z.infer<typeof ActivityPayloadSchema>
export type ActivityDefinition = z.infer<typeof ActivityDefinitionSchema>
export type ActivityInput = z.infer<typeof ActivityInputSchema>
export type ArithmeticGridConfig = Extract<ActivityPayload, { type: 'arithmetic_grid' }>['config']
export type MatchingConfig = z.infer<typeof MatchingConfigSchema>
export type ClozeConfig = z.infer<typeof ClozeConfigSchema>
export type TrueFalseConfig = z.infer<typeof TrueFalseConfigSchema>
export type OpenQuestionsConfig = z.infer<typeof OpenQuestionsConfigSchema>
export type CanvaDesignConfig = z.infer<typeof CanvaDesignConfigSchema>
export type MatchingPair = z.infer<typeof MatchingPairSchema>
export type TrueFalseStatement = z.infer<typeof TrueFalseStatementSchema>
export type OpenQuestion = z.infer<typeof OpenQuestionSchema>
export type Placement = z.infer<typeof PlacementSchema>
export type SheetPage = z.infer<typeof SheetPageSchema>
export type Sheet = z.infer<typeof SheetSchema>
export type SheetInput = z.infer<typeof SheetInputSchema>
