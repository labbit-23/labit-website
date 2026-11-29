import { SITE_URL } from "../siteUrl.js";

// ItemList of visible catalogue items: name and detail-page URL only (no prices, offers or ratings).
export function itemListJsonLd(path, items, urlFor) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    url: `${SITE_URL}${path}`,
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: `${SITE_URL}${urlFor(it)}` })),
  };
}

// BreadcrumbList only. crumbs: [{name, path}] (path relative to the site root).
export function breadcrumbJsonLd(crumbs) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${SITE_URL}${c.path}` })),
  };
}
