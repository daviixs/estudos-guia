import { z } from "zod";

export const studyGoalSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1),
  detail: z.string(),
  targetPerWeek: z.number().int().min(1).max(7),
  currentStreak: z.number().int().nonnegative(),
  bestStreak: z.number().int().nonnegative(),
  completedDates: z.array(z.string()), // YYYY-MM-DD
  createdAt: z.string().datetime(),
  isArchived: z.boolean(),
  completedToday: z.boolean(),
});

export const createGoalBodySchema = z.object({
  title: z.string().min(1),
  detail: z.string().default(""),
  targetPerWeek: z.number().int().min(1).max(7).default(5),
});

export const updateGoalBodySchema = z.object({
  title: z.string().min(1).optional(),
  detail: z.string().optional(),
  targetPerWeek: z.number().int().min(1).max(7).optional(),
});

export const streakSummarySchema = z.object({
  longestCurrentStreak: z.number().int().nonnegative(),
  goalsHitToday: z.number().int().nonnegative(),
  activeCount: z.number().int().nonnegative(),
  goals: z.array(studyGoalSchema),
});

export type StudyGoal = z.infer<typeof studyGoalSchema>;
export type CreateGoalBody = z.infer<typeof createGoalBodySchema>;
export type UpdateGoalBody = z.infer<typeof updateGoalBodySchema>;
export type StreakSummary = z.infer<typeof streakSummarySchema>;
