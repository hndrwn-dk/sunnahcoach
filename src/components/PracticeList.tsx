import Link from "next/link";
import type { PracticeView } from "@/lib/site";
import type { PersonaId } from "@/lib/vocab";
import { StatusBadge } from "./DraftBanner";

export function PracticeList({ persona, items }: { persona: PersonaId; items: PracticeView[] }) {
  return (
    <ul className="link-list">
      {items.map(({ practice, summary }) => (
        <li key={practice.slug}>
          <Link href={`/${persona}/${practice.slug}`}>
            <span className="item-title">
              {practice.title}
              <StatusBadge status={practice.status} />
            </span>
            <span className="item-text">{summary}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
