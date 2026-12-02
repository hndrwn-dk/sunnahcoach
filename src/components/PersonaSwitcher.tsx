"use client";

import Link from "next/link";
import { writePersona } from "@/lib/persona-store";
import { SWAP } from "./PageTransition";
import { LABELS, PERSONAS, type PersonaId } from "@/lib/vocab";

/** Switch persona in one tap, from any persona page. The choice is remembered. */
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
          {LABELS[id]}
        </Link>
      ))}
    </nav>
  );
}
