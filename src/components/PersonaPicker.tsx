"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import type { Persona } from "@/lib/content";
import { readPersona, writePersona } from "@/lib/persona-store";
import { ChevronRight, PersonaIcon } from "./Icon";

const subscribe = () => () => {};

/**
 * One plain link per persona, so it works without JavaScript. Once hydrated,
 * a remembered choice is offered first as "Continue as …".
 */
export function PersonaPicker({ personas }: { personas: Persona[] }) {
  const remembered = useSyncExternalStore(subscribe, () => readPersona(), () => null);
  const current = personas.find((p) => p.id === remembered);

  return (
    <>
      {current && (
        <p className="continue">
          <Link className="button" href={`/${current.id}`}>
            Continue as {current.title.replace(/^I'm (a |an )?/, "")}
            <ChevronRight className="button-icon" />
          </Link>
        </p>
      )}
      <ul className="persona-grid">
        {personas.map((p) => (
          <li key={p.id}>
            <Link className="persona-card" href={`/${p.id}`} onClick={() => writePersona(p.id)}>
              <span className="persona-icon">
                <PersonaIcon id={p.id} />
              </span>
              <span className="persona-text">
                <span className="persona-title">{p.title}</span>
                <span className="persona-blurb">{p.blurb}</span>
              </span>
              <ChevronRight className="chevron" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
