"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import type { Persona } from "@/lib/content";
import { readPersona, writePersona } from "@/lib/persona-store";
import { CheckIcon, ChevronRight, PersonaIcon } from "./Icon";
import { FORWARD } from "./PageTransition";

const subscribe = () => () => {};

export interface PersonaChoice extends Persona {
  /** Number of practices this persona can read today. */
  count: number;
}

/**
 * One plain link per persona, so it works without JavaScript. Once hydrated,
 * a remembered choice is marked so it can be picked up again at a glance.
 */
export function PersonaPicker({ personas }: { personas: PersonaChoice[] }) {
  const remembered = useSyncExternalStore(subscribe, () => readPersona(), () => null);

  return (
    <ul className="persona-grid">
      {personas.map((p) => {
        const current = p.id === remembered;
        return (
          <li key={p.id}>
            <Link
              className="persona-card"
              href={`/${p.id}`}
              transitionTypes={FORWARD}
              onClick={() => writePersona(p.id)}
              data-current={current || undefined}
            >
              {current && (
                <span className="persona-check">
                  <CheckIcon />
                </span>
              )}
              <span className="persona-icon">
                <PersonaIcon id={p.id} />
              </span>
              <span className="persona-text">
                <span className="persona-title">{p.title}</span>
                <span className="persona-blurb">{p.blurb}</span>
              </span>
              <span className="persona-foot">
                <span>
                  {current ? "Continue" : p.count > 0 ? `${p.count} practices` : "Coming soon"}
                </span>
                <ChevronRight className="chevron" />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
