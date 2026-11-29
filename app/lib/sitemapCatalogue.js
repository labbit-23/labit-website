import { packageSlug, testSlug } from "./slug.js";

// Detail-page sitemap entries. Fails soft: any error or an unavailable catalogue yields [] so static entries still ship.
export async function catalogueSitemapEntries(load, siteUrl, now = new Date()) {
  try {
    const cat = await load();
    if (!cat || cat.unavailable) return [];
    const e = (path) => ({ url: `${siteUrl}${path}`, lastModified: now, changeFrequency: "daily", priority: 0.6 });
    return [
      ...(cat.packages || []).map((p) => e(`/packages/${encodeURIComponent(packageSlug(p))}`)),
      ...(cat.tests || []).map((t) => e(`/tests/${encodeURIComponent(testSlug(t))}`)),
    ];
  } catch {
    return [];
  }
}
