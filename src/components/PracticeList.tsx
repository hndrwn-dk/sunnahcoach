import Link from "next/link";
import type { PracticeView } from "@/lib/site";
import type { PersonaId } from "@/lib/vocab";
import { StatusBadge } from "./DraftBanner";
import { ChevronRight, Glyph } from "./Icon";
import { FORWARD } from "./PageTransition";

export function PracticeList({
  persona,
  items,
  icon,
}: {
  persona: PersonaId;
  items: PracticeView[];
  /** Icon id of the group these practices sit in. */
  icon: string;
}) {
  return (
    <ul className="group">
      {items.map(({ practice, summary }) => (
        <li key={practice.slug}>
          <Link className="row" href={`/${persona}/${practice.slug}`} transitionTypes={FORWARD}>
            <span className="row-icon">
              <Glyph id={icon} />
            </span>
            <span className="row-text">
              <span className="row-title">
                {practice.title}
                <StatusBadge status={practice.status} />
              </span>
              <span className="row-sub">{summary}</span>
            </span>
            <span className="row-go">
              <ChevronRight className="chevron" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
