import { beforeAll, describe, expect, test } from "vitest";
import { cleanEnglish, normalizeGrade, parseArabic, toHadith } from "../../pipeline/clean";
import { readSnapshot } from "../../pipeline/dump";
import type { Hadith } from "@/lib/types";

/** Any markup left behind: sunnah.com bracket tags or HTML tags. */
const HTML = /<\/?[A-Za-z][\w-]*(\s[^<>]*)?\/?>/;
const MARKUP = /\[\/?(prematn|matn|postmatn|narrator|name|place|quran|verse|poem|commentary)\b[^\]]*\]|<\/?[A-Za-z][\w-]*(\s[^<>]*)?\/?>/;

describe("cleanup of real snapshot rows", () => {
  const byRef = new Map<string, Hadith>();
  beforeAll(async () => {
    for await (const r of readSnapshot("tests/fixtures/real-rows.sql")) byRef.set(`${r.collection}:${r.hadithNumber}`, toHadith(r));
  });

  test("no markup survives in any Arabic or English text", () => {
    expect(byRef.size).toBe(9);
    for (const [ref, h] of byRef) {
      expect(`${ref}: ${h.arabic.isnad}`).not.toMatch(MARKUP);
      expect(`${ref}: ${h.arabic.matn}`).not.toMatch(MARKUP);
      expect(`${ref}: ${h.english}`).not.toMatch(HTML);
    }
  });

  test("place and name tags are unwrapped, keeping their words", () => {
    const h = byRef.get("bukhari:2587")!;
    expect(h.arabic.matn + h.arabic.isnad).not.toContain("[place]");
    const ar = byRef.get("bukhari:3371")!.arabic;
    expect(`${ar.isnad} ${ar.matn}`).toContain("إِسْمَاعِيلَ");
  });

  test("postmatn text stays with the saying", () => {
    expect(byRef.get("bukhari:2")!.arabic.matn).not.toContain("postmatn");
  });

  test("a <p> between two words leaves a break, not fused words", () => {
    expect(byRef.get("bukhari:5933")!.english).toMatch(/^Narrated Abu Huraira:\s+The Prophet said/);
  });

  test("links are unwrapped to their text", () => {
    expect(byRef.get("bukhari:24")!.english).not.toContain("href");
  });
});

describe("cleanEnglish HTML", () => {
  test("<p> and <br> separate words; inline tags are unwrapped", () => {
    expect(cleanEnglish("said:<p>The man<br>went <i>home</i> <a href='/x'>here</a>.")).toBe(
      "said:\n\nThe man went home here.",
    );
  });

  test("translator brackets in English are kept", () => {
    expect(cleanEnglish("He [the Prophet] said [as above].")).toBe("He [the Prophet] said [as above].");
  });
});

describe("parseArabic edge cases", () => {
  test("genuine bracketed Arabic text is kept", () => {
    expect(parseArabic("[matn]نص[/matn] [صَحِيحٌ]").matn).toBe("نص [صَحِيحٌ]");
  });

  test("several matn blocks and a stray closing tag leave no markers", () => {
    const r = parseArabic("[prematn]أ[/prematn][matn]ب[/matn][prematn]ج[/prematn][matn]د[/matn][/matn]");
    expect(r.isnad).toBe("أ");
    expect(r.matn).toBe("ب ج د");
  });
});

describe("normalizeGrade weak variants", () => {
  const g = (l: string) => normalizeGrade(l, "ahmad");
  test.each([
    "Isnād Da'īf, Isnād Hasan",
    "Sahih lighairihi. Da'of (Darussalam) [ because it is interrupted",
    "Hasan because of corroborating evidence; this is a da'eef isnad]",
    "A Hasan hadeeth] , Da\\'if (Darussalam)",
    "No basis for this wording، see Hadīth 192 instead, Hasan",
    "Da if",
    "Mawdu' (Fabricated)",
    "lts isnad is munqati’]",
    '[{"graded_by": "Zubair `Aliza\'i", "grade": "Isn\\u0101d Da\'\\u012bf", "priority": 40}]',
  ])("%s is weak", (label) => {
    expect(g(label)).toBe("daif");
  });

  test("ordinary sahih and hasan labels are unchanged", () => {
    expect(g("Sahih")).toBe("sahih");
    expect(g("Hasan Sahih")).toBe("hasan");
    expect(g("Sahih li ghairih")).toBe("sahih");
    expect(g('[{"graded_by": "Zubair `Aliza\'i", "grade": "Isn\\u0101d Hasan", "priority": 40}]')).toBe("hasan");
  });
});
