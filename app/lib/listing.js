import { loadCatalogue, matchesQuery } from "./catalogue";

export const PAGE_SIZE = 20;

export async function listing(kind, sp) {
  const q = String(sp.q || "").slice(0, 80);
  const home = sp.home === "1";
  const popular = sp.popular === "1";
  const cat = await loadCatalogue({ q, popular });
  let items = kind === "tests" ? cat.tests : cat.packages;
  items = items.filter((i) => matchesQuery(i, q) && (!home || i.home_collection) && (!popular || i.popular));
  items.sort((a, b) => Number(b.popular) - Number(a.popular) || a.name.localeCompare(b.name));
  const pages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, parseInt(sp.page, 10) || 1));
  return { kind, items: items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total: items.length, sample: cat.fixture, unavailable: cat.unavailable, q, home, popular, page, pages };
}
