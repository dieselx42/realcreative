import type { MetadataRoute } from "next";

import { BRAND } from "@/lib/brand";
import { GUIDES, HUB_PAGE, absoluteUrl } from "@/lib/seo";

/**
 * Indexable pages only (per-scan results and the admin are excluded).
 * lastModified comes from the content registry, not the build time, so crawlers
 * only see a page as changed when its content actually changed.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const latest = [...GUIDES, HUB_PAGE]
    .map((p) => p.updated)
    .sort()
    .pop()!;
  return [
    {
      url: BRAND.url,
      lastModified: new Date(latest),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: absoluteUrl(HUB_PAGE.path),
      lastModified: new Date(HUB_PAGE.updated),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...GUIDES.map((g) => ({
      url: absoluteUrl(g.path),
      lastModified: new Date(g.updated),
      changeFrequency: "monthly" as const,
      priority: g.path === "/restaurant-seo" ? 0.9 : 0.7,
    })),
    {
      url: `${BRAND.url}/privacy`,
      lastModified: new Date("2026-12-02"),
      changeFrequency: "yearly",
      priority: 0.2,
    },
    {
      url: `${BRAND.url}/terms`,
      lastModified: new Date("2026-12-02"),
      changeFrequency: "yearly",
      priority: 0.2,
    },
  ];
}
