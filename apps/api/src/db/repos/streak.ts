import { getDb } from "../client.js";

export type GoalRow = {
  id: string;
  title: string;
  detail: string;
  target_per_week: number;
  current_streak: number;
  best_streak: number;
  created_at: string;
  is_archived: number;
};

export function listGoalRows(includeArchived = false): GoalRow[] {
  if (includeArchived) {
    return getDb()
      .prepare("SELECT * FROM goals ORDER BY created_at DESC")
      .all() as GoalRow[];
  }
  return getDb()
    .prepare(
      "SELECT * FROM goals WHERE is_archived = 0 ORDER BY created_at DESC",
    )
    .all() as GoalRow[];
}

export function getGoalRow(id: string): GoalRow | null {
  const row = getDb()
    .prepare("SELECT * FROM goals WHERE id = ?")
    .get(id) as GoalRow | undefined;
  return row ?? null;
}

export function insertGoal(row: GoalRow): void {
  getDb()
    .prepare(
      `INSERT INTO goals (
         id, title, detail, target_per_week, current_streak, best_streak, created_at, is_archived
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      row.id,
      row.title,
      row.detail,
      row.target_per_week,
      row.current_streak,
      row.best_streak,
      row.created_at,
      row.is_archived,
    );
}

export function updateGoalRow(
  id: string,
  patch: {
    title?: string;
    detail?: string;
    target_per_week?: number;
    current_streak?: number;
    best_streak?: number;
    is_archived?: number;
  },
): void {
  const current = getGoalRow(id);
  if (!current) return;
  getDb()
    .prepare(
      `UPDATE goals SET
         title = ?,
         detail = ?,
         target_per_week = ?,
         current_streak = ?,
         best_streak = ?,
         is_archived = ?
       WHERE id = ?`,
    )
    .run(
      patch.title ?? current.title,
      patch.detail ?? current.detail,
      patch.target_per_week ?? current.target_per_week,
      patch.current_streak ?? current.current_streak,
      patch.best_streak ?? current.best_streak,
      patch.is_archived ?? current.is_archived,
      id,
    );
}

export function listCompletions(goalId: string): string[] {
  const rows = getDb()
    .prepare(
      "SELECT day FROM goal_completions WHERE goal_id = ? ORDER BY day DESC",
    )
    .all(goalId) as Array<{ day: string }>;
  return rows.map((r) => r.day);
}

export function hasCompletion(goalId: string, day: string): boolean {
  const row = getDb()
    .prepare(
      "SELECT 1 AS ok FROM goal_completions WHERE goal_id = ? AND day = ?",
    )
    .get(goalId, day) as { ok: number } | undefined;
  return Boolean(row);
}

export function addCompletion(goalId: string, day: string): void {
  getDb()
    .prepare(
      `INSERT OR IGNORE INTO goal_completions (goal_id, day) VALUES (?, ?)`,
    )
    .run(goalId, day);
}

export function removeCompletion(goalId: string, day: string): void {
  getDb()
    .prepare("DELETE FROM goal_completions WHERE goal_id = ? AND day = ?")
    .run(goalId, day);
}
