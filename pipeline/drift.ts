import type { Practice } from "../src/lib/content";
import type { Hadith } from "../src/lib/types";
import type { ApiHadith } from "./api";
import { normalizeGrade } from "./clean";

/**
 * Drift check: compares the hadith in `data/hadith.json` (built from the
 * official snapshot) with what the sunnah.com API returns for the same URNs.
 *
 * The API does not return the snapshot text unchanged (see text_transform.py
 * in github.com/sunnah-com/api): it strips bracket markers such as [matn],
 * re-serialises HTML, and rewrites some English terms ("Allah's Apostle" ->
 * "Allah's Messenger (ﷺ)", "the Prophet" -> "the Prophet (ﷺ)"). So the API is
 * never used as a data source here. Both sides are reduced to a fingerprint
 * that ignores exactly those differences; anything else that differs is drift,
 * meaning sunnah.com has changed the hadith since our snapshot.
 */

export interface DriftItem {
  urn: number;
  ref: string;
  practices: string[];
  problem: string;
}

/** The API's `strip_shortcodes`: any lowercase [tag] or [/tag], with optional attributes. */
const SHORTCODE = /\[\/?[a-z]+(?:\s+[a-z]+=(?:"[^"]*"|'[^']*'))*\]/g;
const HTML_TAG = /<\/?[A-Za-z][\w-]*(?:\s[^<>]*)?\/?>/g;
const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const code = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : m;
    }
    return ENTITIES[e.toLowerCase()] ?? m;
  });
}

/**
 * The API's English term rewrites, undone in one direction on both sides:
 * every form is mapped to the same neutral text, so a rewrite never counts as
 * drift. Order matters: the longer phrases go first.
 */
const TERM_FOLDS: [RegExp, string][] = [
  [/\(may peace be upon him\)/g, ""],
  [/\((?:saws|SAW|saw)\)/g, ""],
  [/\(ﷺ\)/g, ""],
  [/P\.B\.U\.H\.|PBUH|peace_be_upon_him|ﷺ/g, ""],
  [/he Apostle of Allaa?h/g, "he Messenger of Allah"],
  [/Allah's Apostle/g, "Allah's Messenger"],
  [/he Holy Prophet/g, "he Prophet"],
];

/** Letters (with their diacritics) and digits only, after unwrapping markup. */
function fingerprint(text: string, english: boolean): string {
  let s = decodeEntities(text.replace(SHORTCODE, " ").replace(HTML_TAG, " "));
  s = s.replace(/\s+/g, " ");
  if (english) for (const [re, to] of TERM_FOLDS) s = s.replace(re, to);
  return s.normalize("NFC").replace(/[^\p{L}\p{M}\p{N}]+/gu, "");
}

/** The grade strings in a snapshot label: a JSON-form label is a list, a plain one a single grade. */
function gradeTexts(label: string): string[] {
  const l = label.trim();
  if (l === "") return [];
  if (l.startsWith("[{")) {
    try {
      return (JSON.parse(l) as { grade?: string }[]).map((g) => (g.grade ?? "").trim());
    } catch {
      // Not valid JSON: the API returns it as one plain grade too.
    }
  }
  return [l];
}

/**
 * Quotes text that came from the API (or the snapshot) for the Markdown issue
 * body: inline code, no backticks or line breaks, '@' broken up so it can't
 * mention anyone, and capped in length.
 */
export function quote(text: string): string {
  const s = text.replace(/[`\r\n]+/g, " ").replace(/@/g, "@​").trim();
  return `\`${s.length > 80 ? `${s.slice(0, 80)}…` : s}\``;
}

/** Where two fingerprints first differ, as a short excerpt of each. */
function firstDifference(a: string, b: string): string {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  const cut = (s: string) => `…${s.slice(Math.max(0, i - 20), i + 40)}…`;
  return `ours ${quote(cut(a))} vs API ${quote(cut(b))}`;
}

/**
 * Compares every cited hadith with the API's copy. Returns one item per
 * difference; an empty list means no drift.
 */
export function checkDrift(opts: {
  practices: Practice[];
  current: Record<string, Hadith>;
  api: Map<number, ApiHadith>;
  missing: number[];
}): DriftItem[] {
  const { practices, current, api, missing } = opts;
  const cited = new Map<number, { ref: string; practices: string[] }>();
  for (const p of practices) {
    for (const { urn, ref } of p.hadith) {
      const c = cited.get(urn) ?? { ref, practices: [] };
      c.practices.push(p.slug);
      cited.set(urn, c);
    }
  }

  const items: DriftItem[] = [];
  for (const urn of [...cited.keys()].sort((a, b) => a - b)) {
    const { ref, practices: slugs } = cited.get(urn)!;
    const add = (problem: string) => items.push({ urn, ref, practices: slugs, problem });
    const ours = current[String(urn)];
    if (!ours) {
      add("not in data/hadith.json (run the snapshot refresh)");
      continue;
    }
    const theirs = api.get(urn);
    if (!theirs || missing.includes(urn)) {
      add("not returned by the sunnah.com API (removed or renumbered?)");
      continue;
    }
    const en = theirs.hadith.find((t) => t.lang === "en");
    const ar = theirs.hadith.find((t) => t.lang === "ar");
    if (!en || !ar) {
      add("API response has no English or Arabic text");
      continue;
    }

    const apiRef = `${theirs.collection}:${theirs.hadithNumber}`;
    if (apiRef !== ours.ref) add(`reference changed: ours ${quote(ours.ref)}, API ${quote(apiRef)}`);
    if (en.urn !== ours.englishUrn) add(`English URN changed: ours ${quote(String(ours.englishUrn))}, API ${quote(String(en.urn))}`);

    const apiGrades = (en.grades ?? []).map((g) => (g.grade ?? "").trim());
    const ourGrades = gradeTexts(ours.gradeLabel);
    if (JSON.stringify(apiGrades) !== JSON.stringify(ourGrades)) {
      const apiLabel = apiGrades.join(", ");
      const apiGrade = normalizeGrade(apiLabel, theirs.collection);
      add(`grade changed: ours ${quote(ours.gradeLabel)} (${ours.grade}), API ${quote(apiLabel)} (${apiGrade})`);
    }

    const pairs: [string, string, string, boolean][] = [
      ["Arabic text", `${ours.arabic.isnad} ${ours.arabic.matn}`, ar.body ?? "", false],
      ["English text", ours.english, en.body ?? "", true],
      ["English chapter title", ours.chapter, en.chapterTitle ?? "", true],
    ];
    for (const [part, a, b, english] of pairs) {
      const fa = fingerprint(a, english);
      const fb = fingerprint(b, english);
      if (fa !== fb) add(`${part} changed: ${firstDifference(fa, fb)}`);
    }
  }
  return items;
}

/** A Markdown report for the refresh issue. */
export function driftReport(items: DriftItem[]): string {
  const lines = items.map((d) => `- URN ${d.urn} (${quote(d.ref)}; ${d.practices.join(", ")}): ${d.problem}`);
  return `${items.length} difference(s) between data/hadith.json and the sunnah.com API:\n\n${lines.join("\n")}\n`;
}
