import type { Grade, Hadith, RawRow } from "../src/lib/types";

/** HTML tags in the snapshot text: <p>, <br>, <i>, <a href=…>, <c_q10>, <bdo> and the like. */
const HTML_TAG = /<\/?[A-Za-z][\w-]*(?:\s[^<>]*)?\/?>/g;
const PARAGRAPH = /<\/?p(?:\s[^<>]*)?>/gi;
const LINE_BREAK = /<br\s*\/?>/gi;

/**
 * Mechanical cleanup only: paragraph tags become paragraph breaks, line breaks
 * become spaces, other HTML tags are unwrapped (their text is kept); whitespace
 * runs with two or more newlines become one paragraph break and every other
 * run one space; trim. No word is added, removed or changed. Square brackets
 * are translator insertions in the English and are kept.
 */
export function cleanEnglish(text: string | null): string {
  if (!text) return "";
  return text
    .replace(PARAGRAPH, "\n\n")
    .replace(LINE_BREAK, "\n")
    .replace(HTML_TAG, "")
    .replace(/\s+/g, (ws) => ((ws.match(/\n/g)?.length ?? 0) >= 2 ? "\n\n" : " "))
    .trim();
}

/**
 * sunnah.com's own Arabic markup. Only these tag names are unwrapped: genuine
 * bracketed Arabic text such as [صَحِيحٌ] must stay.
 */
const ARABIC_TAG = /\[\/?(?:prematn|matn|postmatn|narrator|name|place|quran|verse|poem|commentary)\b[^\]]*\]/g;

const collapse = (s: string) => s.replace(/\s+/g, " ").trim();
const unwrap = (s: string) => collapse(s.replace(ARABIC_TAG, " ").replace(HTML_TAG, " "));

/**
 * Splits the Arabic text into chain (isnad) and saying (matn) at the first
 * [matn] marker; all of sunnah.com's markup and any HTML is unwrapped, keeping
 * the words. Without a [matn] marker the whole text is matn. Nothing is
 * dropped: text after the first [matn] (later blocks, [postmatn]) stays with
 * the saying.
 */
export function parseArabic(text: string | null): { isnad: string; matn: string } {
  if (!text) return { isnad: "", matn: "" };
  const open = text.indexOf("[matn]");
  if (open < 0) return { isnad: "", matn: unwrap(text) };
  return { isnad: unwrap(text.slice(0, open)), matn: unwrap(text.slice(open)) };
}

/** A weak-grade marker anywhere in the label, after folding transliteration variants. */
const WEAK =
  /\bd[ae] ?[aeiou]*f\b|\bweak|\bma[uw]d[uo]|\bfabricat|\bmunkar|\bshadh|\bmunqati|\binterrupt|\bno basis/;

/** Lower-cases and folds a label: decodes the JSON-form labels, strips diacritics, apostrophes and backslashes. */
function foldLabel(label: string): string {
  let l = label.trim();
  if (l.startsWith("[{")) {
    try {
      const parsed = JSON.parse(l) as { grade?: string }[];
      l = parsed.map((g) => g.grade ?? "").join(", ");
    } catch {
      // Not valid JSON: fold it as plain text.
    }
  }
  return l
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/['’‘`ʿʾ\\]/g, "")
    .replace(/[[\](){}]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/** Maps a free-text grade label onto the fixed set. A weak marker wins; unknown labels are `other`. */
export function normalizeGrade(label: string, collection: string): Grade {
  const l = foldLabel(label);
  if (l === "") return collection === "bukhari" || collection === "muslim" ? "sahih" : "ungraded";
  if (WEAK.test(l)) return "daif";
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
