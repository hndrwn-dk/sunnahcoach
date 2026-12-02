"use client";

import { useEffect, useState } from "react";
import { Glyph } from "./Icon";

export interface SectionLink {
  id: string;
  label: string;
}

/**
 * Floating shortcuts to the sections of a persona page. Plain anchor links, so
 * they work without JavaScript; once hydrated, the section in view is highlighted.
 */
export function SectionNav({ sections }: { sections: SectionLink[] }) {
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter((el) => el !== null);
    if (els.length === 0) return;
    // A section is "in view" while it crosses a line a third of the way down the screen.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-33% 0px -66% 0px" },
    );
    for (const el of els) observer.observe(el);
    return () => observer.disconnect();
  }, [sections]);

  return (
    <nav className="section-nav" aria-label="Sections">
      {sections.map((s) => (
        <a key={s.id} href={`#${s.id}`} aria-current={s.id === active ? "true" : undefined}>
          <Glyph id={s.id} />
          {s.label}
        </a>
      ))}
    </nav>
  );
}
