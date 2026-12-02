import type { MetadataRoute } from "next";

import { BRAND } from "@/lib/brand";

/** Indexable pages only (per-scan results and the admin are excluded). */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: BRAND.url, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${BRAND.url}/privacy`, lastModified, changeFrequency: "yearly", priority: 0.2 },
    { url: `${BRAND.url}/terms`, lastModified, changeFrequency: "yearly", priority: 0.2 },
  ];
}
