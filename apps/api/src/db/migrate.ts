import type { DatabaseSync } from "node:sqlite";

function columnExists(
  db: DatabaseSync,
  table: string,
  column: string,
): boolean {
  const rows = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{
    name: string;
  }>;
  return rows.some((row) => row.name === column);
}

function addColumnIfMissing(
  db: DatabaseSync,
  table: string,
  column: string,
  ddl: string,
): void {
  if (columnExists(db, table, column)) return;
  db.exec(`ALTER TABLE ${table} ADD COLUMN ${ddl}`);
}

export function migrate(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS study_items (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      detail TEXT NOT NULL,
      column TEXT NOT NULL CHECK (column IN ('todo', 'doing', 'done'))
    );

    CREATE TABLE IF NOT EXISTS study_notes (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      source_path TEXT NOT NULL,
      day_folder TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS flash_cards (
      id TEXT PRIMARY KEY,
      kind TEXT NOT NULL CHECK (kind IN ('open', 'closed')),
      question TEXT NOT NULL,
      reference_answer TEXT NOT NULL,
      options_json TEXT NOT NULL,
      note_id TEXT,
      source_path TEXT NOT NULL,
      interval_days INTEGER NOT NULL,
      ease REAL NOT NULL,
      repetitions INTEGER NOT NULL,
      due_date TEXT NOT NULL,
      last_reviewed_at TEXT,
      last_user_answer TEXT,
      last_feedback TEXT,
      queue TEXT NOT NULL DEFAULT 'new',
      learning_step INTEGER NOT NULL DEFAULT 0,
      lapses INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (note_id) REFERENCES study_notes(id)
    );

    CREATE TABLE IF NOT EXISTS pomodoro (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      focus_minutes INTEGER NOT NULL,
      break_minutes INTEGER NOT NULL,
      phase TEXT NOT NULL,
      remaining_seconds INTEGER NOT NULL,
      is_running INTEGER NOT NULL,
      selected_task_id TEXT,
      completed_focus_sessions INTEGER NOT NULL,
      ends_at_ms INTEGER
    );

    CREATE TABLE IF NOT EXISTS goals (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      detail TEXT NOT NULL,
      target_per_week INTEGER NOT NULL,
      current_streak INTEGER NOT NULL,
      best_streak INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      is_archived INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS goal_completions (
      goal_id TEXT NOT NULL,
      day TEXT NOT NULL,
      PRIMARY KEY (goal_id, day),
      FOREIGN KEY (goal_id) REFERENCES goals(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS day_events (
      id TEXT PRIMARY KEY,
      day TEXT NOT NULL,
      kind TEXT NOT NULL CHECK (
        kind IN ('completedStudy', 'review', 'pomodoro', 'note')
      ),
      title TEXT NOT NULL,
      detail TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_day_events_day
      ON day_events (day, created_at DESC);
  `);

  // DBs antigos criados antes do Anki SM-2.
  addColumnIfMissing(
    db,
    "flash_cards",
    "queue",
    "queue TEXT NOT NULL DEFAULT 'new'",
  );
  addColumnIfMissing(
    db,
    "flash_cards",
    "learning_step",
    "learning_step INTEGER NOT NULL DEFAULT 0",
  );
  addColumnIfMissing(
    db,
    "flash_cards",
    "lapses",
    "lapses INTEGER NOT NULL DEFAULT 0",
  );

  // Legado: cards com progresso sem queue explícito → review.
  db.exec(`
    UPDATE flash_cards
    SET queue = 'review'
    WHERE queue = 'new'
      AND (interval_days > 0 OR repetitions > 0)
  `);
}
