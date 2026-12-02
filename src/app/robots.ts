import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { showDrafts } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  if (showDrafts) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${SITE_URL}/sitemap.xml` };
}
