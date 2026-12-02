import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Practice } from "../src/lib/content";
import type { Hadith } from "../src/lib/types";
import type { HadithDb } from "./db";

const CURATED_GRADES = new Set(["sahih", "hasan"]);

/**
 * Validates every hadith reference in the practices and writes the referenced
 * hadith to `<outDir>/hadith.json` plus `<outDir>/meta.json`. All-or-nothing:
 * every problem is collected and reported in one error, and nothing is written.
 */
export function syncContent(opts: {
  db: HadithDb;
  practices: Practice[];
  outDir: string;
  snapshotDate: string;
}): { hadithCount: number } {
  const { db, practices, outDir, snapshotDate } = opts;
  const problems: string[] = [];
  const found = new Map<number, Hadith>();

  for (const p of practices) {
    for (const { urn, ref } of p.hadith) {
      const h = db.getByUrn(urn);
      if (!h) {
        problems.push(`${p.slug}: URN ${urn} (${ref}) not found in the snapshot`);
        continue;
      }
      if (h.ref !== ref) problems.push(`${p.slug}: URN ${urn} ref is "${h.ref}", file says "${ref}"`);
      if (!CURATED_GRADES.has(h.grade)) {
        problems.push(`${p.slug}: URN ${urn} (${h.ref}) grade is ${h.grade} ("${h.gradeLabel}"), only sahih or hasan allowed`);
      }
      if (!h.arabic.matn) problems.push(`${p.slug}: URN ${urn} (${h.ref}) has empty Arabic matn`);
      if (!h.english) problems.push(`${p.slug}: URN ${urn} (${h.ref}) has empty English text`);
      found.set(urn, h);
    }
  }

  if (problems.length > 0) {
    throw new Error(`Content sync failed with ${problems.length} problem(s):\n${problems.join("\n")}`);
  }

  const hadith: Record<string, Hadith> = {};
  for (const urn of [...found.keys()].sort((a, b) => a - b)) hadith[String(urn)] = found.get(urn)!;
  const meta = { snapshotDate, generatedAt: new Date().toISOString(), hadithCount: found.size };

  mkdirSync(outDir, { recursive: true });
  writeAtomic(join(outDir, "hadith.json"), `${JSON.stringify(hadith, null, 2)}\n`);
  writeAtomic(join(outDir, "meta.json"), `${JSON.stringify(meta, null, 2)}\n`);
  return { hadithCount: found.size };
}

function writeAtomic(path: string, data: string): void {
  const tmp = `${path}.tmp`;
  writeFileSync(tmp, data);
  renameSync(tmp, path);
}
