// Pure helpers for catalogue detail URLs. No framework imports so they are testable with node --test.

// Route params may arrive percent-encoded or already decoded; never throw on a bad escape.
export function safeDecode(v) {
  const s = String(v ?? "");
  try { return decodeURIComponent(s); } catch { return s; }
}

const SLUG_MAX = 120;
export function validSlug(v) {
  const s = String(v ?? "");
  return s.length > 0 && s.length <= SLUG_MAX && !/[\u0000-\u001f]/.test(s);
}

export const packageSlug = (p) => String(p.id);
export const testSlug = (t) => String(t.code || t.id);

export function detailPath(item) {
  return item.type === "package" ? `/packages/${encodeURIComponent(packageSlug(item))}` : `/tests/${encodeURIComponent(testSlug(item))}`;
}

export function findPackage(packages, slug) {
  const s = safeDecode(slug);
  if (!validSlug(s)) return null;
  return packages.find((p) => packageSlug(p) === s) || packages.find((p) => packageSlug(p).toLowerCase() === s.toLowerCase()) || null;
}

// Test codes are upper-case internal codes; match case-insensitively so /tests/cbc works.
export function findTest(tests, code) {
  const s = safeDecode(code).trim().toLowerCase();
  if (!validSlug(s)) return null;
  return tests.find((t) => testSlug(t).toLowerCase() === s) || null;
}

// Params for generateStaticParams. Empty when the catalogue is unavailable.
export function staticParams(cat, kind) {
  if (!cat || cat.unavailable) return [];
  return kind === "package"
    ? (cat.packages || []).map((p) => ({ slug: packageSlug(p) }))
    : (cat.tests || []).map((t) => ({ code: testSlug(t) }));
}
