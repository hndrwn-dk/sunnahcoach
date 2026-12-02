import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import type { Practice } from "@/lib/content";
import type { Hadith } from "@/lib/types";
import type { ApiHadith } from "../../pipeline/api";
import { checkDrift, driftReport, quote } from "../../pipeline/drift";

/*
 * Fixtures:
 * - hadith-subset.json: six entries copied from data/hadith.json (built from the snapshot of 2026-06-17).
 * - urns-response.json: what /v1/hadiths/urns returns for the same six URNs, built from the raw
 *   snapshot rows with the text rules of text_transform.py in github.com/sunnah-com/api
 *   (strip_shortcodes, whitespace, hyperlinks, standardize_terms). Not a live recording: no API
 *   key was used. The lxml re-serialisation step is not reproduced.
 */
const current = JSON.parse(readFileSync("tests/fixtures/api/hadith-subset.json", "utf8")) as Record<string, Hadith>;
const response = JSON.parse(readFileSync("tests/fixtures/api/urns-response.json", "utf8")) as { data: ApiHadith[] };

function practice(slug: string, ...refs: [number, string][]): Practice {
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
    hadith: refs.map(([urn, ref]) => ({ urn, ref })),
    status: "draft",
  };
}

const practices = Object.values(current).map((h) => practice(`p-${h.urn}`, [h.urn, h.ref]));

function apiMap(edit?: (h: ApiHadith) => void): Map<number, ApiHadith> {
  const copy = structuredClone(response.data);
  const m = new Map<number, ApiHadith>();
  for (const h of copy) {
    const urn = h.hadith.find((t) => t.lang === "ar")!.urn;
    if (edit) edit(h);
    m.set(urn, h);
  }
  return m;
}

const en = (h: ApiHadith) => h.hadith.find((t) => t.lang === "en")!;
const ar = (h: ApiHadith) => h.hadith.find((t) => t.lang === "ar")!;
const only = (urn: number, f: (h: ApiHadith) => void) => (h: ApiHadith) => {
  if (ar(h).urn === urn) f(h);
};

describe("checkDrift", () => {
  test("the API's own rewrites of unchanged hadith are not drift", () => {
    // The fixture has [matn] markers stripped and "(ﷺ)" / "Allah's Messenger" rewrites applied.
    expect(JSON.stringify(response)).toContain("ﷺ");
    expect(checkDrift({ practices, current, api: apiMap(), missing: [] })).toEqual([]);
  });

  test("a changed English word is drift, naming the practice", () => {
    const api = apiMap(only(122790, (h) => (en(h).body = en(h).body!.replace("walking", "running"))));
    const items = checkDrift({ practices, current, api, missing: [] });
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ urn: 122790, ref: "bukhari:2363", practices: ["p-122790"] });
    expect(items[0].problem).toMatch(/^English text changed/);
  });

  test("a changed Arabic diacritic is drift", () => {
    const api = apiMap(only(100130, (h) => (ar(h).body = ar(h).body!.replace("يُؤْمِنُ", "يُؤْمِنَ"))));
    const items = checkDrift({ practices, current, api, missing: [] });
    expect(items.map((d) => d.problem)).toEqual([expect.stringMatching(/^Arabic text changed/)]);
  });

  test("a regrade is drift and shows the new grade", () => {
    const api = apiMap(only(720380, (h) => (en(h).grades = [{ graded_by: "Darussalam", grade: "Da'if" }])));
    const items = checkDrift({ practices, current, api, missing: [] });
    expect(items).toHaveLength(1);
    expect(items[0].problem).toBe("grade changed: ours `Hasan` (hasan), API `Da'if` (daif)");
  });

  test("a changed English URN is drift and both values are quoted", () => {
    const api = apiMap(only(100130, (h) => (en(h).urn = 99)));
    const items = checkDrift({ practices, current, api, missing: [] });
    expect(items.map((d) => d.problem)).toEqual([`English URN changed: ours \`${current["100130"].englishUrn}\`, API \`99\``]);
  });

  test("a renumbered hadith is drift", () => {
    const api = apiMap(only(904950, (h) => (h.hadithNumber = "496")));
    const items = checkDrift({ practices, current, api, missing: [] });
    expect(items.map((d) => d.problem)).toEqual(["reference changed: ours `abudawud:495`, API `abudawud:496`"]);
  });

  test("a hadith the API no longer returns is drift", () => {
    const api = apiMap();
    api.delete(2300140);
    const items = checkDrift({ practices, current, api, missing: [2300140] });
    expect(items).toHaveLength(1);
    expect(items[0].problem).toMatch(/not returned by the sunnah.com API/);
  });

  test("a cited hadith missing from data/hadith.json is reported", () => {
    const items = checkDrift({
      practices: [...practices, practice("new", [999, "bukhari:9999"])],
      current,
      api: apiMap(),
      missing: [999],
    });
    expect(items.map((d) => [d.urn, d.problem])).toEqual([[999, expect.stringMatching(/not in data\/hadith.json/)]]);
  });

  test("a hadith shared by two practices is checked once and names both", () => {
    const shared = [practice("a", [100130, "bukhari:13"]), practice("b", [100130, "bukhari:13"])];
    const api = apiMap(only(100130, (h) => (en(h).body += " extra")));
    const items = checkDrift({ practices: shared, current, api, missing: [] });
    expect(items).toHaveLength(1);
    expect(items[0].practices).toEqual(["a", "b"]);
  });

  test("the report lists every difference", () => {
    const api = apiMap(only(904950, (h) => (h.hadithNumber = "496")));
    const report = driftReport(checkDrift({ practices, current, api, missing: [] }));
    expect(report).toContain("1 difference(s)");
    expect(report).toContain("- URN 904950 (`abudawud:495`; p-904950): reference changed");
  });

  test("API strings cannot inject Markdown, mentions or long text into the issue", () => {
    const api = apiMap(only(720380, (h) => (en(h).grades = [{ graded_by: null, grade: "`x` [link](https://evil.example) @someone\n# Heading" + "a".repeat(200) }])));
    const report = driftReport(checkDrift({ practices, current, api, missing: [] }));
    const grade = report.split("API ")[1];
    expect(grade.startsWith("`")).toBe(true);
    expect(grade.slice(1).split("`")[0]).not.toContain("\n");
    expect(report).not.toMatch(/@someone/);
    expect(report.length).toBeLessThan(400);
    expect(quote("a`b@c")).toBe("`a b@​c`");
  });
});
