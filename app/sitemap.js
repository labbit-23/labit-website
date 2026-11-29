import { PRODUCTS } from "./components/products";
import { SITE_URL } from "./seo";

export default function sitemap() {
  const now = new Date();
  return [
    { url: SITE_URL, lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/tests`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/packages`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/platform`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/partner`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    ...(process.env.NEXT_PUBLIC_JOIN_LIVE === "1" ? [{ url: `${SITE_URL}/join`, lastModified: now, changeFrequency: "monthly", priority: 0.5 }] : []),
    ...PRODUCTS.map((p) => ({ url: `${SITE_URL}/products/${p.slug}`, lastModified: now, changeFrequency: "monthly", priority: 0.8 })),
    ...["lab-admin", "collection-centre", "logistics", "dexa"].map((d) => ({ url: `${SITE_URL}/demo/${d}`, lastModified: now, changeFrequency: "yearly", priority: 0.4 })),
  ];
}
