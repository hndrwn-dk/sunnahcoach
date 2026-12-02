"use client";

import { useSyncExternalStore } from "react";
import { timeOfDay } from "@/lib/now";
import { TIMES, type TimeId } from "@/lib/vocab";

const subscribe = () => () => {};

/** One-word names for the stops of the day, short enough to sit on a line. */
const SHORT: Record<TimeId, string> = {
  wake: "Wake",
  wash: "Wash",
  morning: "Morning",
  eat: "Eat",
  work: "Work",
  home: "Home",
  evening: "Evening",
  sleep: "Sleep",
};

/**
 * The shape of a day on the site, from waking to sleep, shown before a persona
 * is chosen. The stop that matches the visitor's clock is marked once hydrated;
 * the strip takes the same space either way, so nothing moves.
 */
export function DayStrip() {
  const now = useSyncExternalStore<TimeId | null>(
    subscribe,
    () => timeOfDay(new Date().getHours()),
    () => null,
  );
  return (
    <ol className="day-strip">
      {TIMES.map((t) => (
        <li key={t} data-now={t === now || undefined}>
          <span className="day-dot" aria-hidden />
          <span className="day-name">{SHORT[t]}</span>
          {t === now && <span className="sr-only"> (now)</span>}
        </li>
      ))}
    </ol>
  );
}
