import { collectionTitle, hadithUrl } from "@/lib/collections";
import { gradeText } from "@/lib/share";
import type { Hadith } from "@/lib/types";
import { BookIcon, ExternalIcon } from "./Icon";

/**
 * One hadith exactly as it is in our copy of the sunnah.com data. All text is
 * rendered as text nodes; nothing here is interpreted as HTML.
 */
export function HadithCard({ hadith }: { hadith: Hadith }) {
  const paragraphs = hadith.english.split(/\n{2,}/);
  const grade = gradeText(hadith);
  return (
    <article className="hadith">
      <h2 className="hadith-head">
        <BookIcon />
        The hadith
      </h2>
      {/* The full Arabic in reading order, as on sunnah.com: the chain of narration in a
          softer colour, then the words of the hadith. */}
      <p className="arabic" lang="ar" dir="rtl">
        {hadith.arabic.isnad && <span className="isnad">{hadith.arabic.isnad} </span>}
        {hadith.arabic.matn}
      </p>
      <div className="english">
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
      <div className="hadith-meta">
        <span className="source">
          <BookIcon />
          {collectionTitle(hadith.collection)} {hadith.hadithNumber}
        </span>
        {grade && (
          <span className="grade">
            <span className="sr-only">Grade: </span>
            {grade}
          </span>
        )}
        <a href={hadithUrl(hadith)} target="_blank" rel="noopener noreferrer">
          View on sunnah.com
          <ExternalIcon />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </article>
  );
}
