import { describe, expect, test } from "vitest";
import { readPersona, STORAGE_KEY, writePersona } from "@/lib/persona-store";

function memoryStorage(): Pick<Storage, "getItem" | "setItem"> {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
  };
}

describe("persona store", () => {
  test("returns null when storage is empty", () => {
    expect(readPersona(memoryStorage())).toBeNull();
  });

  test("returns the persona that was written", () => {
    const s = memoryStorage();
    writePersona("child", s);
    expect(s.getItem(STORAGE_KEY)).toBe("child");
    expect(readPersona(s)).toBe("child");
  });

  test("returns null for a value that is not a persona", () => {
    const s = memoryStorage();
    s.setItem(STORAGE_KEY, "pirate");
    expect(readPersona(s)).toBeNull();
  });

  test("returns null when getItem throws", () => {
    const s = {
      getItem: () => {
        throw new Error("SecurityError");
      },
    };
    expect(readPersona(s)).toBeNull();
  });

  test("writePersona swallows a throwing setItem", () => {
    const s = {
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    };
    expect(() => writePersona("parent", s)).not.toThrow();
  });

  test("with no storage available (no window) nothing throws", () => {
    expect(readPersona()).toBeNull();
    expect(() => writePersona("spouse")).not.toThrow();
  });
});
