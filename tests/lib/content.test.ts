import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, test } from "vitest";
import { loadPersonas, loadPractices } from "@/lib/content";

const VALID = `---
title: T
summary: S
personas: [child]
times: [eat]
hadith:
  - urn: 1
    ref: "bukhari:1"
status: draft
---
`;

const dirs: string[] = [];
function dirWith(name: string, text: string): string {
  const dir = mkdtempSync(join(tmpdir(), "sunnahcoach-content-"));
  dirs.push(dir);
  writeFileSync(join(dir, `${name}.md`), text);
  return dir;
}
afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

describe("loadPractices", () => {
  test("loads a valid file with defaults", () => {
    const [p] = loadPractices("tests/fixtures/content/practices");
    expect(p.slug).toBe("eating-example");
    expect(p.title).toBe("Eating example");
    expect(p.personas).toEqual(["child", "parent"]);
    expect(p.times).toEqual(["eat"]);
    expect(p.relationships).toEqual(["self"]);
    expect(p.situations).toEqual([]);
    expect(p.personaSummary).toEqual({});
    expect(p.hadith).toEqual([{ urn: 100010, ref: "bukhari:1" }]);
    expect(p.status).toBe("draft");
    expect(p.body.trim()).toBe("Longer explanation.");
  });

  test("an unknown persona id throws with the file name", () => {
    const dir = dirWith("bad-persona", VALID.replace("[child]", "[pirate]"));
    expect(() => loadPractices(dir)).toThrow(/bad-persona\.md/);
  });

  test("missing hadith throws", () => {
    const dir = dirWith("no-hadith", VALID.replace(/hadith:\n.*\n.*\n/, ""));
    expect(() => loadPractices(dir)).toThrow(/no-hadith\.md.*hadith/s);
  });

  test("an empty hadith list throws", () => {
    const dir = dirWith("empty-hadith", VALID.replace(/hadith:\n.*\n.*\n/, "hadith: []\n"));
    expect(() => loadPractices(dir)).toThrow(/empty-hadith\.md/);
  });

  test("a bad slug throws", () => {
    const dir = dirWith("Bad_Slug", VALID);
    expect(() => loadPractices(dir)).toThrow(/Bad_Slug\.md.*slug/s);
  });

  test("published without reviewedBy throws", () => {
    const dir = dirWith("unreviewed", VALID.replace("status: draft", "status: published"));
    expect(() => loadPractices(dir)).toThrow(/unreviewed\.md.*reviewedBy/s);
  });

  test("published with reviewedBy loads", () => {
    const dir = dirWith("reviewed", VALID.replace("status: draft", "status: published\nreviewedBy: Ustadh A"));
    expect(loadPractices(dir)[0].reviewedBy).toBe("Ustadh A");
  });

  test("no times, relationships or situations throws", () => {
    const dir = dirWith("untagged", VALID.replace("times: [eat]\n", ""));
    expect(() => loadPractices(dir)).toThrow(/untagged\.md/);
  });

  test("a persona summary for a persona not tagged is rejected", () => {
    const dir = dirWith("stray-summary", VALID.replace("times: [eat]", "times: [eat]\npersonaSummary:\n  pirate: Arr"));
    expect(() => loadPractices(dir)).toThrow(/stray-summary\.md/);
  });
});

describe("loadPersonas", () => {
  test("loads persona definitions", () => {
    expect(loadPersonas("tests/fixtures/content/personas.yaml")).toEqual([
      { id: "child", title: "I'm a child", blurb: "Child blurb." },
      { id: "parent", title: "I'm a parent", blurb: "Parent blurb." },
    ]);
  });
});
