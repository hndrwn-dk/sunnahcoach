import Link from "next/link";
import type { PracticeView } from "@/lib/site";
import type { PersonaId } from "@/lib/vocab";
import { StatusBadge } from "./DraftBanner";
import { ChevronRight } from "./Icon";
import { FORWARD } from "./PageTransition";

export function PracticeList({ persona, items }: { persona: PersonaId; items: PracticeView[] }) {
  return (
    <ul className="group">
      {items.map(({ practice, summary }) => (
        <li key={practice.slug}>
          <Link className="row" href={`/${persona}/${practice.slug}`} transitionTypes={FORWARD}>
            <span className="row-text">
              <span className="row-title">
                {practice.title}
                <StatusBadge status={practice.status} />
              </span>
              <span className="row-sub">{summary}</span>
            </span>
            <ChevronRight className="chevron" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
