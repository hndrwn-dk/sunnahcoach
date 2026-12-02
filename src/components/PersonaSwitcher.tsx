"use client";

import Link from "next/link";
import { ViewTransition } from "react";
import { writePersona } from "@/lib/persona-store";
import { SWAP } from "./PageTransition";
import { LABELS, PERSONAS, type PersonaId } from "@/lib/vocab";

/**
 * Switch persona in one tap, from any persona page. The choice is remembered.
 * The highlight is one shared element across the persona pages, so on a switch
 * it slides from the old choice to the new one instead of blinking.
 */
export function PersonaSwitcher({ current }: { current: PersonaId }) {
  return (
    <nav className="segmented" aria-label="Who you are">
      {PERSONAS.map((id) => (
        <Link
          key={id}
          href={`/${id}`}
          transitionTypes={SWAP}
          aria-current={id === current ? "page" : undefined}
          onClick={() => writePersona(id)}
        >
          {id === current && (
            <ViewTransition name="persona-thumb" share="persona-thumb" default="none">
              <span className="segmented-thumb" aria-hidden="true" />
            </ViewTransition>
          )}
          <span className="segmented-label">{LABELS[id]}</span>
        </Link>
      ))}
    </nav>
  );
}
