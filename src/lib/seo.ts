import type { MetadataRoute } from "next";
import { canonicalPersona, visiblePractices, type SiteSource } from "./site";
import { PERSONAS } from "./vocab";

export const SITE_URL = "https://sunnahcoach.com";

/**
 * Home, About, each persona page and each visible practice once, at its
 * canonical URL. Empty for draft previews, which must not be indexed.
 */
export function sitemapEntries(src?: SiteSource): MetadataRoute.Sitemap {
  if (process.env.SHOW_DRAFTS === "1") return [];
  const paths = [
    "/",
    "/about",
    ...PERSONAS.map((p) => `/${p}`),
    ...visiblePractices(src).map((p) => `/${canonicalPersona(p)}/${p.slug}`),
  ];
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}
