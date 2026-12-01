/** One row of the sunnah.com `HadithTable` snapshot, as parsed from the dump. */
export interface RawRow {
  collection: string;
  bookNumber: string;
  babID: number;
  englishBabNumber: string | null;
  arabicBabNumber: string | null;
  hadithNumber: string;
  ourHadithNumber: number;
  arabicURN: number;
  arabicBabName: string | null;
  arabicText: string | null;
  arabicGrade: string;
  englishURN: number;
  englishBabName: string | null;
  englishText: string | null;
  englishGrade: string;
  lastUpdated: string | null;
  xrefs: string;
}

export type Grade = "sahih" | "hasan" | "daif" | "other" | "ungraded";

/** A snapshot row cleaned for display. Text is unaltered apart from the cleanup in pipeline/clean.ts. */
export interface Hadith {
  /** sunnah.com arabicURN, the identity of the hadith. */
  urn: number;
  englishUrn: number;
  collection: string;
  hadithNumber: string;
  /** `${collection}:${hadithNumber}` */
  ref: string;
  /** Cleaned English chapter title, '' when absent. */
  chapter: string;
  arabic: { isnad: string; matn: string };
  english: string;
  grade: Grade;
  /** Original English grade label, trimmed; '' when empty. */
  gradeLabel: string;
  lastUpdated: string | null;
}
