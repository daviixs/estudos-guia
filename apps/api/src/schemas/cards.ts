import { z } from "zod";

/** Pacote LLM fixo (produto). */
export const LLM_PACK = {
  openCount: 3,
  closedCount: 2,
  totalCount: 5,
} as const;

export const questionKindSchema = z.enum(["open", "closed"]);
export const reviewGradeSchema = z.enum(["again", "hard", "good", "easy"]);
export const cardQueueSchema = z.enum([
  "new",
  "learning",
  "review",
  "relearning",
]);

export const studyNoteSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1),
  body: z.string(),
  sourcePath: z.string(),
  dayFolder: z.string(),
});

export const flashCardSchema = z.object({
  id: z.string().uuid(),
  kind: questionKindSchema,
  question: z.string().min(1),
  /** Gabarito interno (mock / futuro LLM). Não expor na sessão antes de responder. */
  referenceAnswer: z.string(),
  options: z.array(z.string()),
  noteId: z.string().uuid().nullable(),
  sourcePath: z.string(),
  intervalDays: z.number().int().nonnegative(),
  ease: z.number().positive(),
  repetitions: z.number().int().nonnegative(),
  dueDate: z.string().datetime(),
  lastReviewedAt: z.string().datetime().nullable(),
  lastUserAnswer: z.string().nullable(),
  lastFeedback: z.string().nullable(),
  /** Anki queue: new | learning | review | relearning */
  queue: cardQueueSchema.default("new"),
  learningStep: z.number().int().nonnegative().default(0),
  lapses: z.number().int().nonnegative().default(0),
});

/** Card seguro para a UI durante a pergunta (sem gabarito). */
export const flashCardPublicSchema = flashCardSchema.omit({
  referenceAnswer: true,
});

export const gradeResultSchema = z.object({
  grade: reviewGradeSchema,
  feedback: z.string(),
});

export const answerBodySchema = z.object({
  answer: z.string(),
});

export const cardsLibrarySchema = z.object({
  packComposition: z.string(),
  notes: z.array(studyNoteSchema),
  cards: z.array(flashCardSchema),
  dueCount: z.number().int().nonnegative(),
});

export type QuestionKind = z.infer<typeof questionKindSchema>;
export type ReviewGrade = z.infer<typeof reviewGradeSchema>;
export type CardQueue = z.infer<typeof cardQueueSchema>;
export type StudyNote = z.infer<typeof studyNoteSchema>;
export type FlashCard = z.infer<typeof flashCardSchema>;
export type FlashCardPublic = z.infer<typeof flashCardPublicSchema>;
export type GradeResult = z.infer<typeof gradeResultSchema>;
export type AnswerBody = z.infer<typeof answerBodySchema>;

export function packCompositionLabel(): string {
  return `${LLM_PACK.openCount} abertas · ${LLM_PACK.closedCount} fechadas`;
}

export function toPublicCard(card: FlashCard): FlashCardPublic {
  const { referenceAnswer: _hidden, ...rest } = card;
  return rest;
}
