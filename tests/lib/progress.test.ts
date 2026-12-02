import { describe, expect, test } from "vitest";
import { dayKey, doneOn, parseProgress, previousDay, streak, toggle } from "@/lib/progress";

describe("dayKey", () => {
  test("is the local calendar date", () => {
    expect(dayKey(new Date(2026, 11, 2, 23, 59))).toBe("2026-12-02");
    expect(dayKey(new Date(2026, 0, 5, 0, 1))).toBe("2026-01-05");
  });

  test("previousDay crosses months and years", () => {
    expect(previousDay("2026-12-01")).toBe("2026-11-30");
    expect(previousDay("2026-01-01")).toBe("2025-12-31");
    expect(previousDay("2024-03-01")).toBe("2024-02-29");
  });
});

describe("parseProgress", () => {
  test("empty or broken input gives an empty record", () => {
    expect(parseProgress(null)).toEqual({});
    expect(parseProgress("not json")).toEqual({});
    expect(parseProgress("[1,2]")).toEqual({});
    expect(parseProgress('"text"')).toEqual({});
  });

  test("keeps well-formed days and drops the rest", () => {
    const raw = JSON.stringify({
      "2026-12-02": ["a", "b", 3, "a"],
      "yesterday": ["x"],
      "2026-12-01": "nope",
      "2026-11-30": [],
      __proto__x: ["y"],
    });
    expect(parseProgress(raw)).toEqual({ "2026-12-02": ["a", "b"] });
  });
});

describe("toggle", () => {
  test("adds a slug, then removes it again, without changing the input", () => {
    const start = {};
    const once = toggle(start, "2026-12-02", "siwak");
    expect(once).toEqual({ "2026-12-02": ["siwak"] });
    expect(start).toEqual({});
    expect(toggle(once, "2026-12-02", "siwak")).toEqual({});
  });

  test("keeps other slugs and other days", () => {
    const p = { "2026-12-01": ["a"], "2026-12-02": ["a"] };
    expect(toggle(p, "2026-12-02", "b")).toEqual({ "2026-12-01": ["a"], "2026-12-02": ["a", "b"] });
  });

  test("forgets days older than 90 days", () => {
    const p = { "2026-08-01": ["a"], "2026-11-30": ["a"] };
    expect(toggle(p, "2026-12-02", "b")).toEqual({ "2026-11-30": ["a"], "2026-12-02": ["b"] });
  });
});

describe("doneOn and streak", () => {
  const p = { "2026-11-28": ["a"], "2026-11-30": ["a"], "2026-12-01": ["a", "b"], "2026-12-02": ["c"] };

  test("doneOn lists the day's slugs", () => {
    expect(doneOn(p, "2026-12-01")).toEqual(["a", "b"]);
    expect(doneOn(p, "2026-12-03")).toEqual([]);
  });

  test("counts consecutive days ending today", () => {
    expect(streak(p, "2026-12-02")).toBe(3);
  });

  test("a day not yet started does not break yesterday's streak", () => {
    expect(streak(p, "2026-12-03")).toBe(3);
  });

  test("a missed day ends the streak", () => {
    expect(streak(p, "2026-12-04")).toBe(0);
    expect(streak({}, "2026-12-02")).toBe(0);
  });
});
