import { PRODUCTS } from "./components/products";
import { SITE_URL } from "./seo";

export default function sitemap() {
  const now = new Date();
  return [
    { url: `${SITE_URL}/platform`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/partner`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/join`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    ...PRODUCTS.map((p) => ({ url: `${SITE_URL}/products/${p.slug}`, lastModified: now, changeFrequency: "monthly", priority: 0.8 })),
    ...["lab-admin", "collection-centre", "logistics", "dexa"].map((d) => ({ url: `${SITE_URL}/demo/${d}`, lastModified: now, changeFrequency: "yearly", priority: 0.4 })),
  ];
}
