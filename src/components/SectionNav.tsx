"use client";

import { useEffect, useRef, useState } from "react";
import { Spring } from "@/lib/spring";
import { Glyph } from "./Icon";

export interface SectionLink {
  id: string;
  label: string;
}

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Floating shortcuts to the sections of a persona page. Plain anchor links, so
 * they work without JavaScript; once hydrated, the section in view is highlighted
 * by a pill that slides to it on a spring.
 */
export function SectionNav({ sections }: { sections: SectionLink[] }) {
  const [active, setActive] = useState(sections[0]?.id);
  const nav = useRef<HTMLElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const springs = useRef<{ x: Spring; w: Spring } | null>(null);
  // While the page scrolls to a tapped section, the sections it passes do not take the pill.
  const lockedUntil = useRef(0);

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter((el) => el !== null);
    if (els.length === 0) return;
    // A section is "in view" while it crosses a line a third of the way down the screen.
    const observer = new IntersectionObserver(
      (entries) => {
        if (performance.now() < lockedUntil.current) return;
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-33% 0px -66% 0px" },
    );
    for (const el of els) observer.observe(el);
    const unlock = () => {
      lockedUntil.current = 0;
    };
    window.addEventListener("scrollend", unlock);
    return () => {
      observer.disconnect();
      window.removeEventListener("scrollend", unlock);
    };
  }, [sections]);

  // Move the pill under the active link: its position and width each ride their own spring.
  useEffect(() => {
    const m = marker.current;
    const link = nav.current?.querySelector<HTMLAnchorElement>(`a[href="#${CSS.escape(active ?? "")}"]`);
    if (!m || !link) return;
    if (!springs.current) {
      springs.current = {
        x: new Spring(link.offsetLeft, (x) => (m.style.transform = `translateX(${x}px)`)),
        w: new Spring(link.offsetWidth, (w) => (m.style.width = `${w}px`)),
      };
      springs.current.x.jump(link.offsetLeft);
      springs.current.w.jump(link.offsetWidth);
      nav.current?.setAttribute("data-marker", "");
      return;
    }
    const animate = !calm();
    springs.current.x.to(link.offsetLeft, { animate });
    springs.current.w.to(link.offsetWidth, { animate });
  }, [active]);

  // Keep the pill in place when the links change size (fonts loading, a narrower screen).
  useEffect(() => {
    const n = nav.current;
    if (!n) return;
    const ro = new ResizeObserver(() => {
      const link = n.querySelector<HTMLAnchorElement>("a[aria-current]");
      if (link && springs.current) {
        springs.current.x.jump(link.offsetLeft);
        springs.current.w.jump(link.offsetWidth);
      }
    });
    ro.observe(n);
    return () => {
      ro.disconnect();
      springs.current?.x.stop();
      springs.current?.w.stop();
    };
  }, []);

  return (
    <nav className="section-nav" aria-label="Sections" ref={nav}>
      <span className="section-nav-marker" ref={marker} aria-hidden="true" />
      {sections.map((s) => (
        <a
          key={s.id}
          href={`#${s.id}`}
          aria-current={s.id === active ? "true" : undefined}
          onClick={() => {
            lockedUntil.current = performance.now() + 1500;
            setActive(s.id);
          }}
        >
          <Glyph id={s.id} />
          {s.label}
        </a>
      ))}
    </nav>
  );
}
