import { afterEach, describe, expect, test } from "vitest";
import type { Practice } from "@/lib/content";
import { SITE_URL, sitemapEntries } from "@/lib/seo";
import type { SiteSource } from "@/lib/site";

function practice(slug: string, over: Partial<Practice> = {}): Practice {
  return {
    slug,
    title: slug,
    summary: "s",
    body: "",
    personas: ["child", "parent"],
    times: ["eat"],
    relationships: [],
    situations: [],
    personaSummary: {},
    hadith: [{ urn: 1, ref: "bukhari:1" }],
    status: "published",
    reviewedBy: "R",
    ...over,
  };
}

const src = (practices: Practice[]): SiteSource => ({ practices, personas: [], hadith: {} });

const ORIGINAL = process.env.SHOW_DRAFTS;
afterEach(() => {
  if (ORIGINAL === undefined) delete process.env.SHOW_DRAFTS;
  else process.env.SHOW_DRAFTS = ORIGINAL;
});

describe("sitemapEntries", () => {
  test("lists home, about, persona pages and each practice once at its canonical URL", () => {
    delete process.env.SHOW_DRAFTS;
    const urls = sitemapEntries(src([practice("x")])).map((e) => e.url);
    expect(urls).toEqual([
      `${SITE_URL}/`,
      `${SITE_URL}/about`,
      `${SITE_URL}/child`,
      `${SITE_URL}/spouse`,
      `${SITE_URL}/parent`,
      `${SITE_URL}/parent/x`,
    ]);
    expect(urls.filter((u) => u.endsWith("/x"))).toHaveLength(1);
  });

  test("excludes drafts", () => {
    delete process.env.SHOW_DRAFTS;
    const urls = sitemapEntries(src([practice("d", { status: "draft" })])).map((e) => e.url);
    expect(urls.some((u) => u.endsWith("/d"))).toBe(false);
  });

  test("is empty when drafts are shown", () => {
    process.env.SHOW_DRAFTS = "1";
    expect(sitemapEntries(src([practice("x")]))).toEqual([]);
  });
});
