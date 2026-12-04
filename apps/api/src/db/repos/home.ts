import type { StudyColumn, StudyItem } from "../../schemas/home.js";
import { getDb } from "../client.js";

type ItemRow = {
  id: string;
  title: string;
  detail: string;
  column: StudyColumn;
};

export function loadStudyItems(): StudyItem[] {
  const rows = getDb()
    .prepare("SELECT * FROM study_items")
    .all() as ItemRow[];
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    detail: row.detail,
    column: row.column,
  }));
}

export function countStudyItems(): number {
  const row = getDb()
    .prepare("SELECT COUNT(*) AS c FROM study_items")
    .get() as { c: number };
  return row.c;
}

export function replaceStudyItems(items: StudyItem[]): void {
  const db = getDb();
  db.exec("BEGIN");
  try {
    db.exec("DELETE FROM study_items");
    const stmt = db.prepare(
      `INSERT INTO study_items (id, title, detail, column) VALUES (?, ?, ?, ?)`,
    );
    for (const item of items) {
      stmt.run(item.id, item.title, item.detail, item.column);
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

export function upsertStudyItem(item: StudyItem): void {
  getDb()
    .prepare(
      `INSERT INTO study_items (id, title, detail, column)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         title = excluded.title,
         detail = excluded.detail,
         column = excluded.column`,
    )
    .run(item.id, item.title, item.detail, item.column);
}

export function deleteStudyItemRow(id: string): boolean {
  const result = getDb()
    .prepare("DELETE FROM study_items WHERE id = ?")
    .run(id);
  return Number(result.changes) > 0;
}
