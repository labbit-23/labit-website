// Pure package grouping + compare logic (client-side state lives in the component; nothing is stored).
export const MAX_COMPARE = 3;

// Toggle an id in the selection. Returns {ids, full}; full=true when adding was refused because of the limit.
export function toggleCompare(ids, id, max = MAX_COMPARE) {
  const cur = Array.isArray(ids) ? ids : [];
  if (cur.includes(id)) return { ids: cur.filter((x) => x !== id), full: false };
  if (cur.length >= max) return { ids: cur, full: true };
  return { ids: [...cur, id], full: false };
}

const ord = (v) => (Number.isFinite(v) ? v : Number.MAX_SAFE_INTEGER);

export function sortVariants(list) {
  return [...list].sort((a, b) => ord(a.display_order) - ord(b.display_order) || (a.price ?? Infinity) - (b.price ?? Infinity) || a.name.localeCompare(b.name));
}

// Groups by group_name, ordered by the group's lowest display_order then name; variants ordered within.
export function groupPackages(packages) {
  const map = new Map();
  for (const p of packages) {
    const key = p.group_name || "Other packages";
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(p);
  }
  return [...map.entries()]
    .map(([name, variants]) => ({ name, variants: sortVariants(variants), order: Math.min(...variants.map((v) => ord(v.display_order))) }))
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}

const norm = (s) => String(s).trim().toLowerCase();

// Build the side-by-side table model for up to MAX_COMPARE variants.
export function buildComparison(variants, max = MAX_COMPARE) {
  const vs = variants.slice(0, max);
  const labels = new Map();
  for (const v of vs) for (const k of v.key_inclusions || []) if (!labels.has(norm(k))) labels.set(norm(k), k);
  return {
    variants: vs,
    inclusions: [...labels.entries()].map(([key, label]) => ({ label, has: vs.map((v) => (v.key_inclusions || []).some((k) => norm(k) === key)) })),
  };
}

// "and N more" when the hub provided only part of the test list; 0 when complete or the count is unknown.
export function moreCount(pkg) {
  const shown = (pkg.contents || []).length;
  return pkg.test_count && pkg.test_count > shown ? pkg.test_count - shown : 0;
}

export function triLabel(v, yes, no) {
  return v === true ? yes : v === false ? no : "Not stated";
}

// Promo text exactly as the hub supplied it; nothing computed.
export function promoLines(promo) {
  if (!promo) return [];
  if (typeof promo === "string") return [promo];
  return ["label", "title", "text", "description"].map((k) => promo[k]).filter((x) => typeof x === "string" && x.trim()).map((x) => x.trim());
}
