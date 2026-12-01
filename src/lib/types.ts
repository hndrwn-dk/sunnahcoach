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
