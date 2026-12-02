"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import type { Persona } from "@/lib/content";
import { readPersona, writePersona } from "@/lib/persona-store";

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
            Continue as {current.title.replace(/^I'm /, "")}
          </Link>
        </p>
      )}
      <ul className="link-list">
        {personas.map((p) => (
          <li key={p.id}>
            <Link href={`/${p.id}`} onClick={() => writePersona(p.id)}>
              <span className="item-title">{p.title}</span>
              <span className="item-text">{p.blurb}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
