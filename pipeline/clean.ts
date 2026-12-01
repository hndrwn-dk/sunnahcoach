import type { Grade, Hadith, RawRow } from "../src/lib/types";

const TAGS = /<\/?p\s*>|<br\s*\/?>/gi;

/**
 * Mechanical cleanup only: drop stray <p>/</p>/<br> tags, fold whitespace
 * runs holding two or more newlines into one paragraph break, collapse any
 * other whitespace run to a single space, trim. No other character changes.
 */
export function cleanEnglish(text: string | null): string {
  if (!text) return "";
  return text
    .replace(TAGS, "")
    .replace(/\s+/g, (ws) => ((ws.match(/\n/g)?.length ?? 0) >= 2 ? "\n\n" : " "))
    .trim();
}

const collapse = (s: string) => s.replace(/\s+/g, " ").trim();
const unwrapNarrators = (s: string) => s.replace(/\[narrator\b[^\]]*\]([\s\S]*?)\[\/narrator\]/g, "$1");

/**
 * Splits the Arabic text into chain (isnad) and saying (matn) using the
 * snapshot's [prematn]/[matn] markers. Without markers the whole text is matn.
 * Text outside the markers is kept: before [matn] goes to the chain, after
 * [/matn] stays with the saying.
 */
export function parseArabic(text: string | null): { isnad: string; matn: string } {
  if (!text) return { isnad: "", matn: "" };
  const t = unwrapNarrators(text);
  const open = t.indexOf("[matn]");
  const close = t.indexOf("[/matn]");
  if (open < 0 || close < open) {
    return { isnad: "", matn: collapse(t.replace(/\[\/?(pre)?matn\]/g, " ")) };
  }
  const before = t.slice(0, open).replace(/\[\/?prematn\]/g, " ");
  const inner = t.slice(open + "[matn]".length, close);
  const after = t.slice(close + "[/matn]".length);
  return { isnad: collapse(before), matn: collapse(`${inner} ${after}`) };
}

const WEAK = ["da'if", "da’if", "daif", "weak", "maudu", "munkar", "shadh"];

/** Maps a free-text grade label onto the fixed set. Unknown labels are `other`. */
export function normalizeGrade(label: string, collection: string): Grade {
  const l = label.replace(/[[\](){}]/g, " ").trim().toLowerCase();
  if (l === "") return collection === "bukhari" || collection === "muslim" ? "sahih" : "ungraded";
  if (WEAK.some((w) => l.includes(w))) return "daif";
  if (l.includes("hasan")) return "hasan";
  if (l.includes("sahih") || l.includes("qawi")) return "sahih";
  return "other";
}

export function toHadith(row: RawRow): Hadith {
  return {
    urn: row.arabicURN,
    englishUrn: row.englishURN,
    collection: row.collection,
    hadithNumber: row.hadithNumber,
    ref: `${row.collection}:${row.hadithNumber}`,
    chapter: cleanEnglish(row.englishBabName),
    arabic: parseArabic(row.arabicText),
    english: cleanEnglish(row.englishText),
    grade: normalizeGrade(row.englishGrade, row.collection),
    gradeLabel: row.englishGrade.trim(),
    lastUpdated: row.lastUpdated,
  };
}
