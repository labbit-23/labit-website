import { PRODUCTS } from "./components/products";
import { SITE_URL } from "./seo";
import { loadCatalogue } from "./lib/catalogue";
import { catalogueSitemapEntries } from "./lib/sitemapCatalogue";

export const revalidate = 3600;

export default async function sitemap() {
  const now = new Date();
  const detail = await catalogueSitemapEntries(() => loadCatalogue(), SITE_URL, now);
  return [
    { url: SITE_URL, lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/tests`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/packages`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/platform`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/partner`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/join`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    ...PRODUCTS.map((p) => ({ url: `${SITE_URL}/products/${p.slug}`, lastModified: now, changeFrequency: "monthly", priority: 0.8 })),
    ...["lab-admin", "collection-centre", "logistics", "dexa"].map((d) => ({ url: `${SITE_URL}/demo/${d}`, lastModified: now, changeFrequency: "yearly", priority: 0.4 })),
    ...detail,
  ];
}
