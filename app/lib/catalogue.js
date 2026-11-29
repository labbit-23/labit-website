// Server-side catalogue loader. Reads the hub's public catalogue (no PII, no keys). Falls back to a local fixture.
import fixture from "../data/catalogue.fixture.json" with { type: "json" };

const HUB = () => (process.env.HUB_BASE_URL || "https://lab.sdrc.in").replace(/\/+$/, "");

function num(v) {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function contentsList(c) {
  if (c && typeof c === "object" && !Array.isArray(c)) return contentsList(c.tests);
  if (Array.isArray(c)) return c.map((x) => (typeof x === "string" ? x : x?.name)).filter(Boolean).map(String);
  if (typeof c === "string" && c.trim()) return c.split(/[,;\n]/).map((s) => s.trim()).filter(Boolean);
  return [];
}

function count(v) {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : null;
}

function tri(v) {
  return v === true ? true : v === false ? false : null;
}

function strList(v) {
  return Array.isArray(v) ? v.map((x) => String(x ?? "").trim()).filter(Boolean) : [];
}

// Hub-supplied promo, kept exactly as supplied (string or object); never computed or invented here.
function promoOf(v) {
  if (typeof v === "string" && v.trim()) return v.trim();
  if (v && typeof v === "object" && !Array.isArray(v) && Object.keys(v).length) return v;
  return null;
}

export function normaliseItem(raw, fallbackType) {
  if (!raw || typeof raw !== "object") return null;
  const type = raw.type === "package" || fallbackType === "package" ? "package" : "test";
  const name = String(raw.name || "").trim();
  const id = raw.id ?? raw.code;
  if (!name || id === undefined || id === null) return null;
  const contents = type === "package" ? contentsList(raw.contents ?? raw.contents_summary ?? raw.package_contents) : [];
  const co = raw.contents && typeof raw.contents === "object" && !Array.isArray(raw.contents) ? raw.contents : null;
  const item = {
    id: String(id),
    code: String(raw.code || raw.internal_code || "").trim(),
    name,
    price: num(raw.price),
    home_collection: type === "package" ? tri(raw.home_collection) : raw.home_collection === true,
    fasting: type === "package" ? tri(raw.fasting) : raw.fasting === true,
    popular: raw.popular === true,
    type,
    contents,
  };
  if (type === "package") {
    Object.assign(item, {
      group_name: String(raw.group_name || "").trim(),
      display_order: Number.isFinite(Number(raw.display_order)) && raw.display_order !== null && raw.display_order !== "" ? Number(raw.display_order) : null,
      description: String(raw.description || "").trim(),
      promo: promoOf(raw.promo),
      key_inclusions: strList(raw.key_inclusions),
      test_count: co ? count(co.count) : contents.length || null,
      parameter_count: co ? count(co.parameters) : null,
    });
  }
  return item;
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

// May the sample fixture be shown? Never in production unless CATALOGUE_FIXTURE=1; fine in preview and dev.
export function fixtureAllowed(env = process.env) {
  if (env.CATALOGUE_FIXTURE === "1") return true;
  if (env.VERCEL_ENV === "preview") return true;
  if (env.VERCEL_ENV === "production") return false;
  return env.NODE_ENV !== "production";
}

// Returns {tests, packages, fixture, unavailable}. Never throws.
// unavailable = live catalogue failed and the fixture is not allowed (production): callers show the "please call us" state.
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
        if (data.tests.length || data.packages.length) return { ...data, fixture: false, unavailable: false };
      }
    } catch { /* fall through to fixture */ }
  }
  if (!fixtureAllowed()) return { tests: [], packages: [], fixture: false, unavailable: true };
  return { ...normaliseCatalogue(fixture), fixture: true, unavailable: false };
}

export function matchesQuery(item, q) {
  const s = String(q || "").trim().toLowerCase();
  if (!s) return true;
  return `${item.name} ${item.code}`.toLowerCase().includes(s);
}

export function priceLabel(price) {
  return price ? `from ₹${Math.round(price).toLocaleString("en-IN")}` : "price on request";
}
