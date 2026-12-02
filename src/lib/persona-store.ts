import { PERSONAS, type PersonaId } from "./vocab";

export const STORAGE_KEY = "sunnahcoach.persona";

/** localStorage when it exists and is reachable; touching it can itself throw when storage is blocked. */
function browserStorage(): Storage | undefined {
  return typeof window === "undefined" ? undefined : window.localStorage;
}

/** The remembered persona, or null when missing, invalid, or storage is unavailable. */
export function readPersona(storage?: Pick<Storage, "getItem">): PersonaId | null {
  try {
    const value = (storage ?? browserStorage())?.getItem(STORAGE_KEY);
    return PERSONAS.find((p) => p === value) ?? null;
  } catch {
    return null;
  }
}

/** Remembers the persona; silently does nothing when storage is unavailable. */
export function writePersona(id: PersonaId, storage?: Pick<Storage, "setItem">): void {
  try {
    (storage ?? browserStorage())?.setItem(STORAGE_KEY, id);
  } catch {
    // Storage disabled, full or blocked: browsing still works without it.
  }
}
