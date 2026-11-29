// Pure decisions for catalogue detail pages and the sitemap.
import { findPackage, findTest, packageSlug, testSlug } from "./slug.js";

// -> {status: "unavailable" | "notfound" | "ok", item}
export function resolveDetail(cat, kind, key) {
  if (!cat || cat.unavailable) return { status: "unavailable", item: null };
  const item = kind === "package" ? findPackage(cat.packages || [], key) : findTest(cat.tests || [], key);
  return item ? { status: "ok", item } : { status: "notfound", item: null };
}

// Detail pages are noindex when the catalogue is unavailable, and also when only sample data is showing.
export function detailRobots(cat) {
  return !cat || cat.unavailable || cat.fixture ? { index: false, follow: true } : undefined;
}

// Up to n other tests: same fasting flag and popular first, then name. Deterministic, no medical categorisation invented.
export function relatedTests(tests, current, n = 6) {
  const me = testSlug(current);
  return tests
    .filter((t) => testSlug(t) !== me)
    .sort((a, b) => {
      const sa = (a.fasting === current.fasting ? 2 : 0) + (a.popular ? 1 : 0);
      const sb = (b.fasting === current.fasting ? 2 : 0) + (b.popular ? 1 : 0);
      return sb - sa || a.name.localeCompare(b.name);
    })
    .slice(0, n);
}

export function siblingPackages(packages, current) {
  return packages.filter((p) => p.group_name === current.group_name && packageSlug(p) !== packageSlug(current));
}
