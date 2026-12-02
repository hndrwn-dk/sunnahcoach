import { dayKey, parseProgress, PROGRESS_KEY, toggle, type Progress } from "./progress";

/**
 * Browser-side store for progress, shaped for React's useSyncExternalStore.
 * Reads and writes localStorage and never throws: with storage blocked, ticks
 * simply do not persist.
 */
const listeners = new Set<() => void>();
const EMPTY: Progress = {};

let cachedRaw: string | null | undefined;
let cached: Progress = EMPTY;

function read(): string | null {
  try {
    return window.localStorage.getItem(PROGRESS_KEY);
  } catch {
    return null;
  }
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  // Another tab ticked something.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** The current progress. Returns the same object until the stored value changes. */
export function getProgress(): Progress {
  const raw = read();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cached = parseProgress(raw);
  }
  return cached;
}

/** What the server renders, and the first client render: nothing ticked. */
export function getServerProgress(): Progress {
  return EMPTY;
}

/** Ticks or unticks a practice for today. */
export function toggleToday(slug: string): void {
  const next = toggle(getProgress(), dayKey(new Date()), slug);
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
  } catch {
    // Storage disabled, full or blocked: the tick is not kept.
    return;
  }
  for (const l of listeners) l();
}
