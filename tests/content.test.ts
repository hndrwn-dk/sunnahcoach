import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { loadPersonas, loadPractices } from "@/lib/content";
import type { Hadith } from "@/lib/types";

/**
 * Checks the committed content against the committed data, so CI catches a
 * practice edited without re-running `pnpm pipeline sync`.
 */
const practices = loadPractices();
const hadith = JSON.parse(readFileSync("data/hadith.json", "utf8")) as Record<string, Hadith>;
const HTML = /<\/?[A-Za-z][\w-]*(\s[^<>]*)?\/?>/;
const MARKUP = /\[\/?(prematn|matn|postmatn|narrator|name|place|quran|verse|poem|commentary)\b[^\]]*\]|<\/?[A-Za-z][\w-]*(\s[^<>]*)?\/?>/;

test("personas load", () => {
  expect(loadPersonas().map((p) => p.id)).toEqual(["child", "spouse", "parent"]);
});

test.each(practices.flatMap((p) => p.hadith.map((r) => [p.slug, r.urn, r.ref] as const)))(
  "%s cites %i (%s), present, matching, sahih or hasan, no markup",
  (_slug, urn, ref) => {
    const h = hadith[String(urn)];
    expect(h, "missing from data/hadith.json; run pnpm pipeline sync").toBeDefined();
    expect(h.ref).toBe(ref);
    expect(["sahih", "hasan"]).toContain(h.grade);
    expect(h.arabic.matn + " " + h.arabic.isnad).not.toMatch(MARKUP);
    expect(h.english).not.toMatch(HTML);
  },
);
