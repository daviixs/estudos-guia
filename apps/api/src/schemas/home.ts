import { z } from "zod";

export const dayStatusSchema = z.enum(["empty", "studied", "missed", "today"]);

export const studyColumnSchema = z.enum(["todo", "doing", "done"]);

export const planEntryKindSchema = z.enum(["revisao", "bloco", "sessao"]);

export const calendarDaySchema = z.object({
  date: z.string(), // YYYY-MM-DD
  dayNumber: z.number().int().positive(),
  status: dayStatusSchema,
  inCurrentMonth: z.boolean(),
});

export const studyItemSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1),
  detail: z.string(),
  column: studyColumnSchema,
});

export const planEntrySchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1),
  subtitle: z.string(),
  kind: planEntryKindSchema,
  timeRange: z.string().nullable(),
  isCollapsedGroup: z.boolean(),
  collapsedCount: z.number().int().positive().nullable(),
});

export const monthGoalSchema = z.object({
  studiedDays: z.number().int().nonnegative(),
  elapsedDays: z.number().int().positive(),
  percent: z.number().min(0).max(100),
  summaryLabel: z.string(),
});

export const homeDashboardSchema = z.object({
  monthTitle: z.string(),
  monthGoal: monthGoalSchema,
  calendarDays: z.array(calendarDaySchema),
  planProgressLabel: z.string(),
  planEntries: z.array(planEntrySchema),
  studyItems: z.array(studyItemSchema),
});

export const moveStudyItemBodySchema = z.object({
  column: studyColumnSchema,
});

export const createStudyItemBodySchema = z.object({
  title: z.string().min(1),
  detail: z.string().default(""),
  column: studyColumnSchema.default("todo"),
});

export const updateStudyItemBodySchema = z
  .object({
    title: z.string().min(1).optional(),
    detail: z.string().optional(),
    column: studyColumnSchema.optional(),
  })
  .refine(
    (v) =>
      v.title !== undefined || v.detail !== undefined || v.column !== undefined,
    { message: "informe title, detail e/ou column" },
  );

export type DayStatus = z.infer<typeof dayStatusSchema>;
export type StudyColumn = z.infer<typeof studyColumnSchema>;
export type PlanEntryKind = z.infer<typeof planEntryKindSchema>;
export type CalendarDay = z.infer<typeof calendarDaySchema>;
export type StudyItem = z.infer<typeof studyItemSchema>;
export type PlanEntry = z.infer<typeof planEntrySchema>;
export type MonthGoal = z.infer<typeof monthGoalSchema>;
export type HomeDashboard = z.infer<typeof homeDashboardSchema>;
export type MoveStudyItemBody = z.infer<typeof moveStudyItemBodySchema>;
export type CreateStudyItemBody = z.infer<typeof createStudyItemBodySchema>;
export type UpdateStudyItemBody = z.infer<typeof updateStudyItemBodySchema>;

/** Labels PT alinhados ao Swift `StudyColumn.rawValue`. */
export const studyColumnLabels: Record<StudyColumn, string> = {
  todo: "A estudar",
  doing: "Estudando",
  done: "Feito",
};
