import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { buildDb, openDb, type HadithDb } from "../../pipeline/db";

const FIXTURE = "tests/fixtures/sample.sql";

describe("hadith database", () => {
  let dir: string;
  let dbPath: string;
  let db: HadithDb;
  let built: { rows: number; snapshotDate: string };

  beforeAll(async () => {
    dir = mkdtempSync(join(tmpdir(), "sunnahcoach-db-"));
    dbPath = join(dir, "hadith.sqlite");
    built = await buildDb(FIXTURE, dbPath);
    db = openDb(dbPath);
  });

  afterAll(() => {
    db?.close();
    rmSync(dir, { recursive: true, force: true });
  });

  test("builds one row per snapshot row", () => {
    expect(built.rows).toBe(5);
  });

  test("snapshotDate is the latest last_updated date", () => {
    expect(built.snapshotDate).toBe("2026-06-19");
  });

  test("the opened database reports its snapshot date", () => {
    expect(db.snapshotDate()).toBe("2026-06-19");
  });

  test("getByUrn returns the cleaned hadith", () => {
    const h = db.getByUrn(100010)!;
    expect(h.ref).toBe("bukhari:1");
    expect(h.arabic.matn).toBe("إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ");
    expect(h.grade).toBe("sahih");
    expect(db.getByUrn(999)).toBeUndefined();
  });

  test("search matches English text and respects grade filters", () => {
    expect(db.search("intentions").map((h) => h.urn)).toEqual([100010]);
    expect(db.search("intentions", { grades: ["daif"] })).toEqual([]);
    expect(db.search("weak", { grades: ["daif"] }).map((h) => h.urn)).toEqual([600040]);
  });

  test("search filters by collection and limit", () => {
    expect(db.search("hand", { collections: ["riyadussalihin"] }).map((h) => h.ref)).toEqual(["riyadussalihin:3"]);
    expect(db.search("hand", { collections: ["bukhari"] })).toEqual([]);
    expect(db.search("chapter", { limit: 1 })).toHaveLength(1);
  });

  test("search tolerates punctuation in the query", () => {
    expect(() => db.search(`eat "right" hand (OR) -x*`)).not.toThrow();
  });

  test("building twice into the same path replaces the data", async () => {
    db.close();
    const again = await buildDb(FIXTURE, dbPath);
    expect(again.rows).toBe(5);
    db = openDb(dbPath);
    expect(db.search("intentions")).toHaveLength(1);
  });
});
