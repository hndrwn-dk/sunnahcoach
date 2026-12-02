import { afterEach, describe, expect, test } from "vitest";
import type { Practice } from "@/lib/content";
import {
  allPracticePaths,
  canonicalPersona,
  getPersonaView,
  getPracticeView,
  personaSequence,
  practiceNeighbours,
  visiblePractices,
  type SiteSource,
} from "@/lib/site";
import type { Hadith } from "@/lib/types";

function hadith(urn: number): Hadith {
  return {
    urn,
    englishUrn: urn + 1,
    collection: "bukhari",
    hadithNumber: String(urn),
    ref: `bukhari:${urn}`,
    chapter: "",
    arabic: { isnad: "", matn: "نص" },
    english: "Text",
    grade: "sahih",
    gradeLabel: "",
    lastUpdated: null,
  };
}

function practice(slug: string, over: Partial<Practice> = {}): Practice {
  return {
    slug,
    title: slug,
    summary: `${slug} summary`,
    body: "",
    personas: ["child", "spouse", "parent"],
    times: ["eat"],
    relationships: [],
    situations: [],
    personaSummary: {},
    hadith: [{ urn: 1, ref: "bukhari:1" }],
    status: "published",
    reviewedBy: "Reviewer",
    ...over,
  };
}

function source(practices: Practice[]): SiteSource {
  return {
    practices,
    personas: [
      { id: "child", title: "I'm a child", blurb: "c" },
      { id: "spouse", title: "I'm a spouse", blurb: "s" },
      { id: "parent", title: "I'm a parent", blurb: "p" },
    ],
    hadith: { "1": hadith(1), "2": hadith(2) },
  };
}

const ORIGINAL = process.env.SHOW_DRAFTS;
afterEach(() => {
  if (ORIGINAL === undefined) delete process.env.SHOW_DRAFTS;
  else process.env.SHOW_DRAFTS = ORIGINAL;
});

describe("visiblePractices", () => {
  test("drafts and reviewed practices are hidden by default", () => {
    delete process.env.SHOW_DRAFTS;
    const src = source([practice("pub"), practice("draft", { status: "draft" }), practice("rev", { status: "reviewed" })]);
    expect(visiblePractices(src).map((p) => p.slug)).toEqual(["pub"]);
  });

  test("everything is shown with SHOW_DRAFTS=1", () => {
    process.env.SHOW_DRAFTS = "1";
    const src = source([practice("pub"), practice("draft", { status: "draft" })]);
    expect(visiblePractices(src).map((p) => p.slug)).toEqual(["pub", "draft"]);
  });
});

describe("getPersonaView", () => {
  test("uses the persona summary when present and the general summary otherwise", () => {
    const src = source([practice("a", { personaSummary: { child: "child words" } })]);
    expect(getPersonaView("child", src).day[0].practices[0].summary).toBe("child words");
    expect(getPersonaView("parent", src).day[0].practices[0].summary).toBe("a summary");
  });

  test("groups follow TIMES order, omit empty groups and list multi-tagged practices twice", () => {
    const src = source([
      practice("sleep", { times: ["sleep"] }),
      practice("both", { times: ["wake", "sleep"] }),
      practice("eat", { times: ["eat"] }),
    ]);
    const day = getPersonaView("spouse", src).day;
    expect(day.map((g) => g.time)).toEqual(["wake", "eat", "sleep"]);
    expect(day[2].practices.map((v) => v.practice.slug)).toEqual(["sleep", "both"]);
    expect(day[0].practices.map((v) => v.practice.slug)).toEqual(["both"]);
  });

  test("relationships and situations are grouped in vocabulary order", () => {
    const src = source([
      practice("r", { times: [], relationships: ["society", "family"] }),
      practice("s", { times: [], situations: ["sick", "angry"] }),
    ]);
    const view = getPersonaView("parent", src);
    expect(view.relationships.map((g) => g.relationship)).toEqual(["family", "society"]);
    expect(view.situations.map((g) => g.situation)).toEqual(["angry", "sick"]);
    expect(view.day).toEqual([]);
  });

  test("only practices tagged for the persona appear", () => {
    const src = source([practice("kids", { personas: ["child"] })]);
    expect(getPersonaView("parent", src).day).toEqual([]);
  });

  test("resolves hadith from the data file", () => {
    const src = source([practice("a", { hadith: [{ urn: 2, ref: "bukhari:2" }, { urn: 1, ref: "bukhari:1" }] })]);
    expect(getPersonaView("child", src).day[0].practices[0].hadith.map((h) => h.urn)).toEqual([2, 1]);
  });

  test("a missing hadith tells you to run the sync", () => {
    const src = source([practice("a", { hadith: [{ urn: 99, ref: "bukhari:99" }] })]);
    expect(() => getPersonaView("child", src)).toThrow(/run pipeline sync/);
  });
});

describe("getPracticeView", () => {
  test("is undefined for a persona the practice is not tagged with", () => {
    const src = source([practice("kids", { personas: ["child"] })]);
    expect(getPracticeView("parent", "kids", src)).toBeUndefined();
    expect(getPracticeView("child", "kids", src)?.practice.slug).toBe("kids");
  });

  test("is undefined for a hidden draft and an unknown slug", () => {
    delete process.env.SHOW_DRAFTS;
    const src = source([practice("d", { status: "draft" })]);
    expect(getPracticeView("child", "d", src)).toBeUndefined();
    expect(getPracticeView("child", "nope", src)).toBeUndefined();
  });
});

describe("allPracticePaths", () => {
  test("lists every persona of every visible practice and no drafts", () => {
    delete process.env.SHOW_DRAFTS;
    const src = source([practice("a", { personas: ["child", "parent"] }), practice("d", { status: "draft" })]);
    expect(allPracticePaths(src)).toEqual([
      { persona: "child", slug: "a" },
      { persona: "parent", slug: "a" },
    ]);
  });
});

describe("canonicalPersona", () => {
  test("prefers parent, then the first tagged persona in PERSONAS order", () => {
    expect(canonicalPersona(practice("a", { personas: ["child", "parent"] }))).toBe("parent");
    expect(canonicalPersona(practice("a", { personas: ["spouse", "child"] }))).toBe("child");
  });
});

describe("personaSequence and practiceNeighbours", () => {
  const src = () =>
    source([
      practice("rel", { times: [], relationships: ["family"] }),
      practice("eat-1", { times: ["eat"] }),
      practice("wake-1", { times: ["wake"], relationships: ["family"] }),
      practice("parent-only", { personas: ["parent"], times: ["sleep"] }),
      practice("hidden", { status: "draft", times: ["wake"] }),
    ]);

  test("lists each visible practice once: the day in order, then relationships, then situations", () => {
    delete process.env.SHOW_DRAFTS;
    expect(personaSequence("child", src()).map((v) => v.practice.slug)).toEqual(["wake-1", "eat-1", "rel"]);
    expect(personaSequence("parent", src()).map((v) => v.practice.slug)).toEqual([
      "wake-1",
      "eat-1",
      "parent-only",
      "rel",
    ]);
  });

  test("neighbours give the previous and next practice and the position", () => {
    delete process.env.SHOW_DRAFTS;
    const mid = practiceNeighbours("child", "eat-1", src())!;
    expect(mid.previous?.practice.slug).toBe("wake-1");
    expect(mid.next?.practice.slug).toBe("rel");
    expect([mid.position, mid.total]).toEqual([2, 3]);

    const first = practiceNeighbours("child", "wake-1", src())!;
    expect(first.previous).toBeUndefined();
    const last = practiceNeighbours("child", "rel", src())!;
    expect(last.next).toBeUndefined();
  });

  test("neighbours are undefined for a hidden or unknown practice", () => {
    delete process.env.SHOW_DRAFTS;
    expect(practiceNeighbours("child", "hidden", src())).toBeUndefined();
    expect(practiceNeighbours("child", "parent-only", src())).toBeUndefined();
  });
});
