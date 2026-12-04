import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { migrate } from "./migrate.js";

let db: DatabaseSync | null = null;

export function dataDir(): string {
  const fromEnv = process.env.DATA_DIR?.trim();
  if (fromEnv) return path.resolve(fromEnv);
  return path.resolve(process.cwd(), "data");
}

export function dbPath(): string {
  const preferred = path.join(dataDir(), "recall.sqlite");
  const legacy = path.join(dataDir(), "estudos-guia.sqlite");
  if (!fs.existsSync(preferred) && fs.existsSync(legacy)) return legacy;
  return preferred;
}

export function getDb(): DatabaseSync {
  if (!db) {
    throw new Error("db_not_initialized: chame initDb() no boot");
  }
  return db;
}

export function initDb(): DatabaseSync {
  if (db) return db;

  const dir = dataDir();
  fs.mkdirSync(dir, { recursive: true });

  const file = dbPath();
  db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  migrate(db);
  console.log(`[db] sqlite ready at ${file}`);
  return db;
}

export function closeDb(): void {
  if (!db) return;
  db.close();
  db = null;
}
