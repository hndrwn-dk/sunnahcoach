/**
 * Which practices a visitor ticked off on which day. Kept on the visitor's own
 * device only; nothing here is sent anywhere.
 *
 * Shape: { "2026-12-02": ["practice-slug", ...], ... }, days in local time.
 */
export type Progress = Record<string, string[]>;

export const PROGRESS_KEY = "sunnahcoach.progress";

/** How many days of history are kept. */
const KEEP_DAYS = 90;

const DAY = /^\d{4}-\d{2}-\d{2}$/;

const pad = (n: number) => String(n).padStart(2, "0");

/** The local calendar date of a moment, as YYYY-MM-DD. */
export function dayKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function shift(day: string, days: number): string {
  const [y, m, d] = day.split("-").map(Number);
  return dayKey(new Date(y, m - 1, d + days));
}

export function previousDay(day: string): string {
  return shift(day, -1);
}

/** Reads stored progress, keeping only well-formed days. Anything else is dropped. */
export function parseProgress(raw: string | null): Progress {
  if (!raw) return {};
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return {};
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) return {};
  const out: Progress = {};
  for (const [day, slugs] of Object.entries(value)) {
    if (!DAY.test(day) || !Array.isArray(slugs)) continue;
    const clean = [...new Set(slugs.filter((s): s is string => typeof s === "string"))];
    if (clean.length > 0) out[day] = clean;
  }
  return out;
}

/** Ticks a practice for a day, or unticks it if it was ticked. Returns a new record. */
export function toggle(progress: Progress, day: string, slug: string): Progress {
  const oldest = shift(day, -KEEP_DAYS);
  const out: Progress = {};
  for (const [d, slugs] of Object.entries(progress)) {
    if (d >= oldest && d !== day) out[d] = slugs;
  }
  const today = progress[day] ?? [];
  const next = today.includes(slug) ? today.filter((s) => s !== slug) : [...today, slug];
  if (next.length > 0) out[day] = next;
  return out;
}

export function doneOn(progress: Progress, day: string): string[] {
  return progress[day] ?? [];
}

/**
 * Consecutive days with at least one practice ticked, ending today. A today
 * with nothing ticked yet does not break a streak that ran up to yesterday.
 */
export function streak(progress: Progress, today: string): number {
  let day = doneOn(progress, today).length > 0 ? today : previousDay(today);
  let count = 0;
  while (doneOn(progress, day).length > 0) {
    count += 1;
    day = previousDay(day);
  }
  return count;
}
