// lib/db.ts
import { format, subDays } from "date-fns";
import type { SQLiteDatabase } from "expo-sqlite";

export type Supplement = { id: number; name: string; color?: string | null };
export type TodayStatus = Record<number, boolean>;

export const todayStr = (d = new Date()) => format(d, "yyyy-MM-dd");

/**
 * Called by <SQLiteProvider onInit={migrate}> exactly once per app start.
 * Creates tables if they don't exist (idempotent), enables useful PRAGMAs.
 */
export async function migrate(db: SQLiteDatabase) {
    console.log('migrate: start')
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS supplements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      color TEXT
    );

    CREATE TABLE IF NOT EXISTS logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      supplement_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      taken_at INTEGER NOT NULL,
      UNIQUE (supplement_id, date),
      FOREIGN KEY (supplement_id) REFERENCES supplements(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_logs_supp_date ON logs (supplement_id, date);
  `);
  console.log('migrate: end')
}

// ---------- Queries (all take db from context) ----------

export async function getSupplements(db: SQLiteDatabase): Promise<Supplement[]> {
  return db.getAllAsync<Supplement>(
    "SELECT id, name, color FROM supplements ORDER BY name ASC"
  );
}

export async function addSupplement(
  db: SQLiteDatabase,
  name: string,
  color?: string
) {
  await db.runAsync(
    "INSERT INTO supplements (name, color) VALUES (?, ?)",
    name.trim(),
    color ?? null
  );
}

export async function deleteSupplement(db: SQLiteDatabase, id: number) {
  await db.runAsync("DELETE FROM supplements WHERE id = ?", id);
}

export async function getTodayStatuses(
  db: SQLiteDatabase
): Promise<TodayStatus> {
  const date = todayStr();
  const rows = await db.getAllAsync<{ id: number; taken: number }>(
    `SELECT s.id as id,
            CASE WHEN l.id IS NULL THEN 0 ELSE 1 END as taken
     FROM supplements s
     LEFT JOIN logs l ON l.supplement_id = s.id AND l.date = ?`,
    date
  );
  return Object.fromEntries(rows.map((r) => [r.id, !!r.taken]));
}

export async function getTodayTakenAts(
  db: SQLiteDatabase
): Promise<Record<number, number | null>> {
  const date = todayStr();
  const rows = await db.getAllAsync<{ id: number; taken_at: number | null }>(
    `SELECT s.id as id, l.taken_at as taken_at
     FROM supplements s
     LEFT JOIN logs l ON l.supplement_id = s.id AND l.date = ?`,
    date
  );
  const map: Record<number, number | null> = {};
  for (const r of rows) map[r.id] = r.taken_at ?? null;
  return map;
}

export async function toggleTodayTaken(
  db: SQLiteDatabase,
  supplementId: number
): Promise<boolean> {
  const date = todayStr();
  const existing = await db.getFirstAsync<{ id: number }>(
    "SELECT id FROM logs WHERE supplement_id = ? AND date = ?",
    supplementId,
    date
  );
  if (existing) {
    await db.runAsync("DELETE FROM logs WHERE id = ?", existing.id);
    return false;
  } else {
    await db.runAsync(
      "INSERT INTO logs (supplement_id, date, taken_at) VALUES (?, ?, ?)",
      supplementId,
      date,
      Date.now()
    );
    return true;
  }
}

export async function currentStreak(
  db: SQLiteDatabase,
  supplementId: number
): Promise<number> {
  const rows = await db.getAllAsync<{ date: string }>(
    "SELECT date FROM logs WHERE supplement_id = ? ORDER BY date DESC",
    supplementId
  );
  if (!rows.length) return 0;

  let streak = 0;
  let cursor = todayStr();
  const set = new Set(rows.map((r) => r.date));
  while (set.has(cursor)) {
    streak += 1;
    const [y, m, d] = cursor.split("-").map(Number);
    cursor = todayStr(subDays(new Date(y, m - 1, d), 1));
  }
  return streak;
}

export async function last30Days(
  db: SQLiteDatabase
): Promise<Array<{ date: string; names: string }>> {
  const end = todayStr();
  const start = todayStr(subDays(new Date(), 29));
  return db.getAllAsync(
    `SELECT l.date as date, GROUP_CONCAT(s.name, ', ') as names
     FROM logs l
     JOIN supplements s ON s.id = l.supplement_id
     WHERE l.date BETWEEN ? AND ?
     GROUP BY l.date
     ORDER BY l.date DESC`,
    start,
    end
  );
}
