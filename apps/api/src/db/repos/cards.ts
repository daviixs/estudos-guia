import type { CardQueue, FlashCard, StudyNote } from "../../schemas/cards.js";
import { inferQueue } from "../../services/anki-sm2.js";
import { getDb } from "../client.js";

type NoteRow = {
  id: string;
  title: string;
  body: string;
  source_path: string;
  day_folder: string;
};

type CardRow = {
  id: string;
  kind: "open" | "closed";
  question: string;
  reference_answer: string;
  options_json: string;
  note_id: string | null;
  source_path: string;
  interval_days: number;
  ease: number;
  repetitions: number;
  due_date: string;
  last_reviewed_at: string | null;
  last_user_answer: string | null;
  last_feedback: string | null;
  queue?: string | null;
  learning_step?: number | null;
  lapses?: number | null;
};

function mapNote(row: NoteRow): StudyNote {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    sourcePath: row.source_path,
    dayFolder: row.day_folder,
  };
}

function mapCard(row: CardRow): FlashCard {
  const intervalDays = row.interval_days;
  const repetitions = row.repetitions;
  const queue = inferQueue({
    queue: (row.queue as CardQueue | null | undefined) ?? null,
    intervalDays,
    repetitions,
  });

  return {
    id: row.id,
    kind: row.kind,
    question: row.question,
    referenceAnswer: row.reference_answer,
    options: JSON.parse(row.options_json) as string[],
    noteId: row.note_id,
    sourcePath: row.source_path,
    intervalDays,
    ease: row.ease,
    repetitions,
    dueDate: row.due_date,
    lastReviewedAt: row.last_reviewed_at,
    lastUserAnswer: row.last_user_answer,
    lastFeedback: row.last_feedback,
    queue,
    learningStep: row.learning_step ?? 0,
    lapses: row.lapses ?? 0,
  };
}

export function loadCardsState(): { notes: StudyNote[]; cards: FlashCard[] } {
  const db = getDb();
  const notes = (
    db.prepare("SELECT * FROM study_notes ORDER BY day_folder, title").all() as NoteRow[]
  ).map(mapNote);
  const cards = (
    db.prepare("SELECT * FROM flash_cards ORDER BY due_date").all() as CardRow[]
  ).map(mapCard);
  return { notes, cards };
}

export function countCards(): number {
  const row = getDb()
    .prepare("SELECT COUNT(*) AS c FROM flash_cards")
    .get() as { c: number };
  return row.c;
}

export function upsertNote(note: StudyNote): void {
  getDb()
    .prepare(
      `INSERT INTO study_notes (id, title, body, source_path, day_folder)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         title = excluded.title,
         body = excluded.body,
         source_path = excluded.source_path,
         day_folder = excluded.day_folder`,
    )
    .run(note.id, note.title, note.body, note.sourcePath, note.dayFolder);
}

export function upsertCard(card: FlashCard): void {
  getDb()
    .prepare(
      `INSERT INTO flash_cards (
         id, kind, question, reference_answer, options_json, note_id, source_path,
         interval_days, ease, repetitions, due_date, last_reviewed_at,
         last_user_answer, last_feedback, queue, learning_step, lapses
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         kind = excluded.kind,
         question = excluded.question,
         reference_answer = excluded.reference_answer,
         options_json = excluded.options_json,
         note_id = excluded.note_id,
         source_path = excluded.source_path,
         interval_days = excluded.interval_days,
         ease = excluded.ease,
         repetitions = excluded.repetitions,
         due_date = excluded.due_date,
         last_reviewed_at = excluded.last_reviewed_at,
         last_user_answer = excluded.last_user_answer,
         last_feedback = excluded.last_feedback,
         queue = excluded.queue,
         learning_step = excluded.learning_step,
         lapses = excluded.lapses`,
    )
    .run(
      card.id,
      card.kind,
      card.question,
      card.referenceAnswer,
      JSON.stringify(card.options),
      card.noteId,
      card.sourcePath,
      card.intervalDays,
      card.ease,
      card.repetitions,
      card.dueDate,
      card.lastReviewedAt,
      card.lastUserAnswer,
      card.lastFeedback,
      card.queue ?? "new",
      card.learningStep ?? 0,
      card.lapses ?? 0,
    );
}

export function replaceCardsLibrary(
  notes: StudyNote[],
  cards: FlashCard[],
): void {
  const db = getDb();
  db.exec("BEGIN");
  try {
    db.exec("DELETE FROM flash_cards");
    db.exec("DELETE FROM study_notes");
    for (const note of notes) upsertNote(note);
    for (const card of cards) upsertCard(card);
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

export function appendPack(note: StudyNote, cards: FlashCard[]): void {
  const db = getDb();
  db.exec("BEGIN");
  try {
    upsertNote(note);
    for (const card of cards) upsertCard(card);
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}
