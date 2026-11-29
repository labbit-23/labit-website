// Server-side catalogue loader. Reads the hub's public catalogue (no PII, no keys). Falls back to a local fixture.
import fixture from "../data/catalogue.fixture.json" with { type: "json" };

const HUB = () => (process.env.HUB_BASE_URL || "https://lab.sdrc.in").replace(/\/+$/, "");

function num(v) {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function contentsList(c) {
  if (Array.isArray(c)) return c.map((x) => (typeof x === "string" ? x : x?.name)).filter(Boolean).map(String);
  if (typeof c === "string" && c.trim()) return c.split(/[,;\n]/).map((s) => s.trim()).filter(Boolean);
  return [];
}

export function normaliseItem(raw, fallbackType) {
  if (!raw || typeof raw !== "object") return null;
  const type = raw.type === "package" || fallbackType === "package" ? "package" : "test";
  const name = String(raw.name || "").trim();
  const id = raw.id ?? raw.code;
  if (!name || id === undefined || id === null) return null;
  return {
    id: String(id),
    code: String(raw.code || raw.internal_code || "").trim(),
    name,
    price: num(raw.price),
    home_collection: raw.home_collection === true,
    fasting: raw.fasting === true,
    popular: raw.popular === true,
    type,
    contents: type === "package" ? contentsList(raw.contents ?? raw.contents_summary ?? raw.package_contents) : [],
  };
}

export function normaliseCatalogue(payload) {
  const p = payload && typeof payload === "object" ? payload : {};
  let tests = Array.isArray(p.tests) ? p.tests : [];
  let packages = Array.isArray(p.packages) ? p.packages : [];
  if (!tests.length && !packages.length && Array.isArray(p.items)) {
    tests = p.items.filter((i) => i?.type !== "package");
    packages = p.items.filter((i) => i?.type === "package");
  }
  return {
    tests: tests.map((i) => normaliseItem(i, "test")).filter(Boolean),
    packages: packages.map((i) => normaliseItem(i, "package")).filter(Boolean),
  };
}

// Returns {tests, packages, fixture: boolean}. Never throws.
export async function loadCatalogue({ q = "", limit = 500, popular = false } = {}) {
  if (process.env.CATALOGUE_FIXTURE !== "1") {
    try {
      const url = new URL(`${HUB()}/api/public/catalogue`);
      url.searchParams.set("q", q);
      url.searchParams.set("limit", String(limit));
      url.searchParams.set("popular", popular ? "1" : "");
      const res = await fetch(url, { next: { revalidate: 300 }, signal: AbortSignal.timeout(5000), headers: { accept: "application/json" } });
      if (res.ok) {
        const data = normaliseCatalogue(await res.json());
        if (data.tests.length || data.packages.length) return { ...data, fixture: false };
      }
    } catch { /* fall through to fixture */ }
  }
  return { ...normaliseCatalogue(fixture), fixture: true };
}

export function matchesQuery(item, q) {
  const s = String(q || "").trim().toLowerCase();
  if (!s) return true;
  return `${item.name} ${item.code}`.toLowerCase().includes(s);
}

export function priceLabel(price) {
  return price ? `from ₹${Math.round(price).toLocaleString("en-IN")}` : "price on request";
}
