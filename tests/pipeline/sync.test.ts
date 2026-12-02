import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import type { Practice } from "@/lib/content";
import { buildDb, openDb, type HadithDb } from "../../pipeline/db";
import { syncContent } from "../../pipeline/sync";

function practice(slug: string, urn: number, ref: string): Practice {
  return {
    slug,
    title: slug,
    summary: "s",
    body: "",
    personas: ["child"],
    times: ["eat"],
    relationships: [],
    situations: [],
    personaSummary: {},
    hadith: [{ urn, ref }],
    status: "draft",
  };
}

describe("syncContent", () => {
  let dir: string;
  let db: HadithDb;
  const snapshotDate = "2026-06-19";

  beforeAll(async () => {
    dir = mkdtempSync(join(tmpdir(), "sunnahcoach-sync-"));
    const dbPath = join(dir, "hadith.sqlite");
    await buildDb("tests/fixtures/sample.sql", dbPath);
    db = openDb(dbPath);
  });
  afterAll(() => {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  });

  const outDir = () => mkdtempSync(join(dir, "out-"));

  test("writes the referenced hadith and meta", () => {
    const out = outDir();
    const res = syncContent({ db, practices: [practice("eating", 100010, "bukhari:1")], outDir: out, snapshotDate });
    expect(res.hadithCount).toBe(1);
    const hadith = JSON.parse(readFileSync(join(out, "hadith.json"), "utf8"));
    expect(Object.keys(hadith)).toEqual(["100010"]);
    expect(hadith["100010"].ref).toBe("bukhari:1");
    const meta = JSON.parse(readFileSync(join(out, "meta.json"), "utf8"));
    expect(meta).toMatchObject({ snapshotDate, hadithCount: 1 });
    expect(typeof meta.generatedAt).toBe("string");
  });

  test("keys are sorted numerically and shared hadith are written once", () => {
    const out = outDir();
    const res = syncContent({
      db,
      practices: [practice("a", 1700030, "riyadussalihin:3"), practice("b", 100010, "bukhari:1"), practice("c", 100010, "bukhari:1")],
      outDir: out,
      snapshotDate,
    });
    expect(res.hadithCount).toBe(2);
    const text = readFileSync(join(out, "hadith.json"), "utf8");
    expect(Object.keys(JSON.parse(text))).toEqual(["100010", "1700030"]);
    expect(text.endsWith("}\n")).toBe(true);
    expect(text).toContain('\n  "100010": {');
  });

  test("a wrong ref throws and writes nothing", () => {
    const out = outDir();
    expect(() =>
      syncContent({ db, practices: [practice("eating", 100010, "bukhari:2")], outDir: out, snapshotDate }),
    ).toThrow(/eating.*ref/);
    expect(existsSync(join(out, "hadith.json"))).toBe(false);
    expect(existsSync(join(out, "meta.json"))).toBe(false);
  });

  test("an unknown URN throws and leaves existing files untouched", () => {
    const out = outDir();
    writeFileSync(join(out, "hadith.json"), "previous\n");
    expect(() =>
      syncContent({ db, practices: [practice("ghost", 999, "bukhari:1")], outDir: out, snapshotDate }),
    ).toThrow(/ghost.*999/);
    expect(readFileSync(join(out, "hadith.json"), "utf8")).toBe("previous\n");
    expect(existsSync(join(out, "meta.json"))).toBe(false);
  });

  test("a weak hadith is rejected for its grade", () => {
    const out = outDir();
    expect(() =>
      syncContent({ db, practices: [practice("weak", 600040, "tirmidhi:8 a")], outDir: out, snapshotDate }),
    ).toThrow(/weak.*grade/);
  });

  test("a Muslim hadith with an empty grade counts as sahih", () => {
    const out = outDir();
    const res = syncContent({ db, practices: [practice("muslim", 200020, "muslim:8 b")], outDir: out, snapshotDate });
    expect(res.hadithCount).toBe(1);
  });

  test("two bad practices produce one error naming both", () => {
    const out = outDir();
    let message = "";
    try {
      syncContent({
        db,
        practices: [practice("first-bad", 999, "x:1"), practice("ok", 100010, "bukhari:1"), practice("second-bad", 100010, "bukhari:9")],
        outDir: out,
        snapshotDate,
      });
    } catch (e) {
      message = (e as Error).message;
    }
    expect(message).toMatch(/first-bad/);
    expect(message).toMatch(/second-bad/);
    expect(existsSync(join(out, "hadith.json"))).toBe(false);
  });

  test("leftover markup in the text fails the sync", () => {
    const out = outDir();
    const real = db.getByUrn(100010)!;
    const dirty: HadithDb = {
      ...db,
      getByUrn: (urn) => (urn === 100010 ? { ...real, arabic: { ...real.arabic, matn: "[place]مكة[/place]" }, english: "a <b>b</b>" } : db.getByUrn(urn)),
    };
    expect(() =>
      syncContent({ db: dirty, practices: [practice("dirty", 100010, "bukhari:1")], outDir: out, snapshotDate }),
    ).toThrow(/dirty.*markup/);
    expect(existsSync(join(out, "hadith.json"))).toBe(false);
  });

  test("a translator's bracket note in English is not mistaken for markup", () => {
    const out = outDir();
    const real = db.getByUrn(100010)!;
    const noted: HadithDb = {
      ...db,
      getByUrn: (urn) => (urn === 100010 ? { ...real, english: "Say [name of the person] here." } : db.getByUrn(urn)),
    };
    expect(() =>
      syncContent({ db: noted, practices: [practice("noted", 100010, "bukhari:1")], outDir: out, snapshotDate }),
    ).not.toThrow();
  });

  test("running twice yields byte-identical hadith.json", () => {
    const out = outDir();
    const practices = [practice("a", 1700030, "riyadussalihin:3"), practice("b", 100010, "bukhari:1")];
    syncContent({ db, practices, outDir: out, snapshotDate });
    const first = readFileSync(join(out, "hadith.json"));
    syncContent({ db, practices, outDir: out, snapshotDate });
    expect(readFileSync(join(out, "hadith.json")).equals(first)).toBe(true);
  });
});
