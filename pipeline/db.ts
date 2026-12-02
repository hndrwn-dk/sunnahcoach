import { existsSync, mkdirSync, renameSync, rmSync } from "node:fs";
import { dirname } from "node:path";
import Database from "better-sqlite3";
import type { Grade, Hadith } from "../src/lib/types";
import { toHadith } from "./clean";
import { readSnapshot } from "./dump";

export const DB_PATH = ".data/hadith.sqlite";

export interface HadithDb {
  /** Latest last_updated date in the snapshot, `YYYY-MM-DD` ('' when undated). */
  snapshotDate(): string;
  getByUrn(urn: number): Hadith | undefined;
  search(query: string, opts?: { collections?: string[]; grades?: Grade[]; limit?: number }): Hadith[];
  close(): void;
}

const SCHEMA = `
  CREATE TABLE hadith (
    urn INTEGER PRIMARY KEY,
    collection TEXT NOT NULL,
    grade TEXT NOT NULL,
    data TEXT NOT NULL
  );
  CREATE INDEX hadith_collection ON hadith (collection);
  CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  CREATE VIRTUAL TABLE hadith_fts USING fts5 (english, chapter, tokenize = 'unicode61 remove_diacritics 2');
`;

/**
 * Parses the snapshot into a fresh SQLite file. The database is built in a
 * temporary file and renamed over `dbPath` only when the whole build succeeds.
 */
export async function buildDb(
  snapshotPath: string,
  dbPath: string = DB_PATH,
): Promise<{ rows: number; snapshotDate: string }> {
  mkdirSync(dirname(dbPath), { recursive: true });
  const tmp = `${dbPath}.tmp`;
  rmSync(tmp, { force: true });
  const db = new Database(tmp);
  let rows = 0;
  let latest = "";
  try {
    db.exec(SCHEMA);
    const insert = db.prepare("INSERT INTO hadith (urn, collection, grade, data) VALUES (?, ?, ?, ?)");
    const insertFts = db.prepare("INSERT INTO hadith_fts (rowid, english, chapter) VALUES (?, ?, ?)");
    db.exec("BEGIN");
    for await (const row of readSnapshot(snapshotPath)) {
      const h = toHadith(row);
      insert.run(h.urn, h.collection, h.grade, JSON.stringify(h));
      insertFts.run(h.urn, h.english, h.chapter);
      rows++;
      const day = h.lastUpdated?.slice(0, 10) ?? "";
      if (day > latest) latest = day;
    }
    db.prepare("INSERT INTO meta (key, value) VALUES ('snapshotDate', ?)").run(latest);
    db.exec("COMMIT");
    db.close();
  } catch (e) {
    if (db.open) db.close();
    rmSync(tmp, { force: true });
    throw e;
  }
  if (existsSync(dbPath)) rmSync(dbPath);
  renameSync(tmp, dbPath);
  return { rows, snapshotDate: latest };
}

/** Turns free text into an FTS5 query of quoted words, so punctuation can't break the syntax. */
function ftsQuery(query: string): string | null {
  const words = query.match(/[\p{L}\p{N}]+/gu);
  return words ? words.map((w) => `"${w}"`).join(" ") : null;
}

export function openDb(dbPath: string = DB_PATH): HadithDb {
  if (!existsSync(dbPath)) {
    throw new Error(`No hadith database at ${dbPath}. Run: pnpm pipeline build-db <snapshot>`);
  }
  const db = new Database(dbPath, { readonly: true, fileMustExist: true });
  const byUrn = db.prepare<[number], { data: string }>("SELECT data FROM hadith WHERE urn = ?");
  return {
    snapshotDate() {
      const r = db.prepare<[], { value: string }>("SELECT value FROM meta WHERE key = 'snapshotDate'").get();
      return r?.value ?? "";
    },
    getByUrn(urn) {
      const r = byUrn.get(urn);
      return r ? (JSON.parse(r.data) as Hadith) : undefined;
    },
    search(query, opts = {}) {
      const match = ftsQuery(query);
      if (!match) return [];
      const where = ["hadith_fts MATCH ?"];
      const params: (string | number)[] = [match];
      if (opts.collections?.length) {
        where.push(`h.collection IN (${opts.collections.map(() => "?").join(", ")})`);
        params.push(...opts.collections);
      }
      if (opts.grades?.length) {
        where.push(`h.grade IN (${opts.grades.map(() => "?").join(", ")})`);
        params.push(...opts.grades);
      }
      params.push(opts.limit ?? 20);
      const sql = `SELECT h.data FROM hadith_fts JOIN hadith h ON h.urn = hadith_fts.rowid
        WHERE ${where.join(" AND ")} ORDER BY bm25(hadith_fts) LIMIT ?`;
      return db
        .prepare<(string | number)[], { data: string }>(sql)
        .all(...params)
        .map((r) => JSON.parse(r.data) as Hadith);
    },
    close() {
      db.close();
    },
  };
}
