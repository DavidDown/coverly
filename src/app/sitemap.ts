import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

// A fixed date keeps the sitemap fully static under Cache Components. Update it
// when the indexable content changes.
const lastModified = new Date("2026-12-01");

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, lastModified, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/quote`, lastModified, changeFrequency: "monthly", priority: 0.8 },
  ];
}
