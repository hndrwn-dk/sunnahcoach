import { describe, expect, test } from "vitest";
import { cleanEnglish, normalizeGrade, parseArabic, toHadith } from "../../pipeline/clean";
import { readSnapshot } from "../../pipeline/dump";

describe("cleanEnglish", () => {
  test("removes stray <p> tags and folds whitespace into paragraphs", () => {
    expect(cleanEnglish("Narrated 'Umar:\n<p>\n\n     I heard\n     him say x.\n<p>\n\n\n")).toBe(
      "Narrated 'Umar:\n\nI heard him say x.",
    );
  });

  test("<br> variants become spaces and </p> a paragraph break, never fusing words", () => {
    expect(cleanEnglish("a<br>b<br/>c<BR />d</p>e")).toBe("a b c d\n\ne");
  });

  test("null becomes empty", () => {
    expect(cleanEnglish(null)).toBe("");
  });

  test("leaves other characters alone and unwraps inline tags", () => {
    expect(cleanEnglish(`He said, "Peace (ﷺ)" & <b>left</b> [then].`)).toBe(`He said, "Peace (ﷺ)" & left [then].`);
  });
});

describe("parseArabic", () => {
  test("splits chain and saying and unwraps narrators", () => {
    expect(
      parseArabic(
        '[prematn]حَدَّثَنَا [narrator id="1" role="first" tooltip="t"]الْحُمَيْدِيُّ[/narrator] قَالَ[/prematn][matn]إِنَّمَا الأَعْمَالُ[/matn]',
      ),
    ).toEqual({ isnad: "حَدَّثَنَا الْحُمَيْدِيُّ قَالَ", matn: "إِنَّمَا الأَعْمَالُ" });
  });

  test("text without markers is all matn", () => {
    expect(parseArabic("نص بلا علامات")).toEqual({ isnad: "", matn: "نص بلا علامات" });
  });

  test("null gives empty parts", () => {
    expect(parseArabic(null)).toEqual({ isnad: "", matn: "" });
  });

  test("text after [/matn] is kept, not dropped", () => {
    expect(parseArabic("[prematn]أ[/prematn][matn]ب[/matn] ج")).toEqual({ isnad: "أ", matn: "ب ج" });
  });
});

describe("normalizeGrade", () => {
  const g = (l: string, c = "tirmidhi") => normalizeGrade(l, c);

  test("sahih labels", () => {
    expect(g("Sahih")).toBe("sahih");
    expect(g("sahih")).toBe("sahih");
    expect(g("Sahih (Darussalam)]")).toBe("sahih");
    expect(g("Qawi (Darussalam)]")).toBe("sahih");
  });

  test("hasan labels, including Hasan Sahih", () => {
    expect(g("Hasan Sahih")).toBe("hasan");
    expect(g("lts isnad is Hasan]")).toBe("hasan");
  });

  test("weak labels win over everything", () => {
    expect(g("Da’if")).toBe("daif");
    expect(g("Da'if")).toBe("daif");
    expect(g("Maudu’")).toBe("daif");
    expect(g("Munkar")).toBe("daif");
    expect(g("Shadh")).toBe("daif");
    expect(g("Da’if; its isnad is Sahih")).toBe("daif");
  });

  test("unrecognised labels are other", () => {
    expect(g("No data")).toBe("other");
  });

  test("empty is ungraded except Bukhari and Muslim", () => {
    expect(g("")).toBe("ungraded");
    expect(g("  ")).toBe("ungraded");
    expect(g("", "bukhari")).toBe("sahih");
    expect(g("", "muslim")).toBe("sahih");
  });
});

describe("toHadith", () => {
  test("maps the fixture's first row", async () => {
    const rows = [];
    for await (const r of readSnapshot("tests/fixtures/sample.sql")) rows.push(r);
    const h = toHadith(rows[0]);
    expect(h.urn).toBe(100010);
    expect(h.englishUrn).toBe(10);
    expect(h.ref).toBe("bukhari:1");
    expect(h.grade).toBe("sahih");
    expect(h.gradeLabel).toBe("Sahih");
    expect(h.chapter).toBe("How the Divine Revelation started");
    expect(h.arabic.matn).toBe("إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ");
    expect(h.english).toContain("intentions");
    expect(toHadith(rows[2]).chapter).toBe("");
    expect(toHadith(rows[3]).grade).toBe("daif");
  });
});
