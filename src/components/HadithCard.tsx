import { collectionTitle, hadithUrl } from "@/lib/collections";
import type { Hadith } from "@/lib/types";

/** The grade as shown: the original label, or "Sahih" for an unlabelled Bukhari/Muslim hadith. */
export function gradeText(h: Pick<Hadith, "grade" | "gradeLabel">): string {
  if (h.gradeLabel) return h.gradeLabel;
  return h.grade === "sahih" ? "Sahih" : "";
}

/**
 * One hadith exactly as it is in our copy of the sunnah.com data. All text is
 * rendered as text nodes; nothing here is interpreted as HTML.
 */
export function HadithCard({ hadith }: { hadith: Hadith }) {
  const paragraphs = hadith.english.split(/\n{2,}/);
  const grade = gradeText(hadith);
  return (
    <article className="hadith">
      <p className="arabic" lang="ar" dir="rtl">
        {hadith.arabic.matn}
      </p>
      {hadith.arabic.isnad && (
        <details>
          <summary>Chain of narration</summary>
          <p className="arabic" lang="ar" dir="rtl">
            {hadith.arabic.isnad}
          </p>
        </details>
      )}
      {paragraphs.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
      <div className="hadith-meta">
        <span>
          {collectionTitle(hadith.collection)} {hadith.hadithNumber}
        </span>
        {grade && <span>Grade: {grade}</span>}
        <a href={hadithUrl(hadith)} rel="noopener">
          View on sunnah.com
        </a>
      </div>
    </article>
  );
}
