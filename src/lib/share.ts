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

/** "Sahih al-Bukhari 1145": the collection and number as shown on the card. */
export function hadithReference(h: Pick<Hadith, "collection" | "hadithNumber">): string {
  return `${collectionTitle(h.collection)} ${h.hadithNumber}`;
}

export interface ShareLinks {
  whatsapp: string;
  telegram: string;
  x: string;
  facebook: string;
}

/**
 * Share pages of the social networks. They are plain links the visitor opens
 * themselves; the site never calls them. X gets a short line because of its
 * length limit, and Facebook takes only the link.
 */
export function shareLinks(text: string, url: string, short: string): ShareLinks {
  const q = encodeURIComponent;
  const withoutUrl = text.endsWith(url) ? text.slice(0, -url.length).trimEnd() : text;
  return {
    whatsapp: `https://wa.me/?text=${q(text)}`,
    telegram: `https://t.me/share/url?url=${q(url)}&text=${q(withoutUrl)}`,
    x: `https://x.com/intent/post?text=${q(short)}&url=${q(url)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${q(url)}`,
  };
}

/**
 * The plain text shared for a practice: its title, then each hadith exactly as
 * stored (full Arabic in reading order, the English translation, the reference
 * and the grade), then the link back to the practice.
 */
export function shareText(title: string, hadith: SharedHadith[], url: string): string {
  const blocks = hadith.map((h) => {
    const arabic = h.arabic.isnad ? `${h.arabic.isnad} ${h.arabic.matn}` : h.arabic.matn;
    const grade = gradeText(h);
    const reference = hadithReference(h);
    return [arabic, h.english, grade ? `${reference} · Grade: ${grade}` : reference].join("\n\n");
  });
  return [title, ...blocks, url].join("\n\n");
}
