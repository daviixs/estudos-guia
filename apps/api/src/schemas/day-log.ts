import { z } from "zod";

export const dayEventKindSchema = z.enum([
  "completedStudy",
  "review",
  "pomodoro",
  "note",
]);

export const dayEventSchema = z.object({
  id: z.string().uuid(),
  kind: dayEventKindSchema,
  title: z.string(),
  detail: z.string(),
  createdAt: z.string().datetime(),
});

export const dayGoalSummarySchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  detail: z.string(),
});

export const dayVaultNoteSchema = z.object({
  name: z.string(),
  relativePath: z.string(),
  preview: z.string(),
});

export const dayDetailSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  dayFolder: z.string().nullable(),
  entries: z.array(dayEventSchema),
  completedGoals: z.array(dayGoalSummarySchema),
  vaultNotes: z.array(dayVaultNoteSchema),
  focusSessions: z.number().int().nonnegative(),
  focusMinutes: z.number().int().nonnegative(),
});

export type DayEventKind = z.infer<typeof dayEventKindSchema>;
export type DayEvent = z.infer<typeof dayEventSchema>;
export type DayDetail = z.infer<typeof dayDetailSchema>;
