import { collectionTitle } from "./collections";
import { SITE_URL } from "./seo";
import type { Hadith } from "./types";

/** The grade as shown: the original label, or "Sahih" for an unlabelled Bukhari/Muslim hadith. */
export function gradeText(h: Pick<Hadith, "grade" | "gradeLabel">): string {
  if (h.gradeLabel) return h.gradeLabel;
  return h.grade === "sahih" ? "Sahih" : "";
}

/** The sunnahcoach.com address of a practice as a persona sees it. */
export function practiceUrl(persona: string, slug: string): string {
  return `${SITE_URL}/${persona}/${slug}`;
}

type SharedHadith = Pick<Hadith, "arabic" | "english" | "collection" | "hadithNumber" | "grade" | "gradeLabel">;

/**
 * The plain text shared for a practice: its title, then each hadith exactly as
 * stored (full Arabic in reading order, the English translation, the reference
 * and the grade), then the link back to the practice.
 */
export function shareText(title: string, hadith: SharedHadith[], url: string): string {
  const blocks = hadith.map((h) => {
    const arabic = h.arabic.isnad ? `${h.arabic.isnad} ${h.arabic.matn}` : h.arabic.matn;
    const grade = gradeText(h);
    const reference = `${collectionTitle(h.collection)} ${h.hadithNumber}`;
    return [arabic, h.english, grade ? `${reference} · Grade: ${grade}` : reference].join("\n\n");
  });
  return [title, ...blocks, url].join("\n\n");
}
