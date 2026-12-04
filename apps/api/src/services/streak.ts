import { randomUUID } from "node:crypto";
import {
  addCompletion,
  getGoalRow,
  hasCompletion,
  insertGoal,
  listCompletions,
  listGoalRows,
  removeCompletion,
  updateGoalRow,
} from "../db/repos/streak.js";
import type {
  CreateGoalBody,
  StreakSummary,
  StudyGoal,
  UpdateGoalBody,
} from "../schemas/streak.js";

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function toDayKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, delta: number): Date {
  const d = startOfDay(date);
  d.setDate(d.getDate() + delta);
  return d;
}

/** Espelha StreakViewModel.recalculateStreak do Swift. */
export function calculateStreak(
  completedDates: Set<string>,
  now = new Date(),
): number {
  let streak = 0;
  let cursor = startOfDay(now);
  const todayKey = toDayKey(cursor);

  if (!completedDates.has(todayKey)) {
    cursor = addDays(cursor, -1);
  }

  while (true) {
    const key = toDayKey(cursor);
    if (completedDates.has(key)) {
      streak += 1;
      cursor = addDays(cursor, -1);
    } else {
      break;
    }
  }

  return streak;
}

function toPublicGoal(
  row: ReturnType<typeof getGoalRow>,
  completedDates: string[],
  todayKey: string,
): StudyGoal | null {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    detail: row.detail,
    targetPerWeek: row.target_per_week,
    currentStreak: row.current_streak,
    bestStreak: row.best_streak,
    completedDates,
    createdAt: row.created_at,
    isArchived: Boolean(row.is_archived),
    completedToday: completedDates.includes(todayKey),
  };
}

function loadGoal(id: string, now = new Date()): StudyGoal | null {
  const row = getGoalRow(id);
  if (!row) return null;
  const completedDates = listCompletions(id);
  return toPublicGoal(row, completedDates, toDayKey(now));
}

export function getStreakSummary(now = new Date()): StreakSummary {
  const todayKey = toDayKey(now);
  const rows = listGoalRows(false);
  const goals = rows
    .map((row) => {
      const completedDates = listCompletions(row.id);
      return toPublicGoal(row, completedDates, todayKey);
    })
    .filter((g): g is StudyGoal => g != null);

  return {
    longestCurrentStreak: goals.reduce(
      (max, g) => Math.max(max, g.currentStreak),
      0,
    ),
    goalsHitToday: goals.filter((g) => g.completedToday).length,
    activeCount: goals.length,
    goals,
  };
}

export function createGoal(body: CreateGoalBody, now = new Date()): StudyGoal {
  const id = randomUUID();
  const createdAt = now.toISOString();
  insertGoal({
    id,
    title: body.title.trim(),
    detail: (body.detail ?? "").trim(),
    target_per_week: body.targetPerWeek ?? 5,
    current_streak: 0,
    best_streak: 0,
    created_at: createdAt,
    is_archived: 0,
  });
  const goal = loadGoal(id, now);
  if (!goal) throw new Error("goal_create_failed");
  return goal;
}

export function updateGoal(
  id: string,
  body: UpdateGoalBody,
  now = new Date(),
): StudyGoal | null {
  const row = getGoalRow(id);
  if (!row || row.is_archived) return null;
  updateGoalRow(id, {
    title: body.title?.trim(),
    detail: body.detail?.trim(),
    target_per_week: body.targetPerWeek,
  });
  return loadGoal(id, now);
}

export function archiveGoal(id: string, now = new Date()): StudyGoal | null {
  const row = getGoalRow(id);
  if (!row) return null;
  updateGoalRow(id, { is_archived: 1 });
  return loadGoal(id, now);
}

export function toggleGoalToday(
  id: string,
  now = new Date(),
): StudyGoal | null {
  const row = getGoalRow(id);
  if (!row || row.is_archived) return null;

  const todayKey = toDayKey(now);
  if (hasCompletion(id, todayKey)) {
    removeCompletion(id, todayKey);
  } else {
    addCompletion(id, todayKey);
  }

  const completed = listCompletions(id);
  const streak = calculateStreak(new Set(completed), now);
  updateGoalRow(id, {
    current_streak: streak,
    best_streak: Math.max(row.best_streak, streak),
  });

  return loadGoal(id, now);
}
