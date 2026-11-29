import test from "node:test";
import assert from "node:assert/strict";
import { toggleCompare, groupPackages, buildComparison, moreCount, promoLines, MAX_COMPARE } from "./compare.js";
import { safeDecode, validSlug, findPackage, findTest, staticParams, detailPath } from "./slug.js";
import { resolveDetail, detailRobots, relatedTests } from "./detail.js";
import { catalogueSitemapEntries } from "./sitemapCatalogue.js";
import { normaliseCatalogue } from "./catalogue.js";
import { itemListJsonLd, breadcrumbJsonLd } from "./jsonld.js";
import { SITE_URL } from "../siteUrl.js";

const P = (id, group, order, price, ki, extra = {}) => ({ id, type: "package", name: id.toUpperCase(), group_name: group, display_order: order, price, key_inclusions: ki, contents: [], test_count: null, ...extra });

test("compare toggle: add, remove, cap at 3", () => {
  let r = toggleCompare([], "a");
  r = toggleCompare(r.ids, "b");
  r = toggleCompare(r.ids, "c");
  assert.deepEqual(r.ids, ["a", "b", "c"]);
  const full = toggleCompare(r.ids, "d");
  assert.equal(full.full, true);
  assert.deepEqual(full.ids, ["a", "b", "c"]);
  assert.deepEqual(toggleCompare(r.ids, "b").ids, ["a", "c"]);
  assert.equal(MAX_COMPARE, 3);
});

test("groups ordered by display_order, variants by order then price", () => {
  const g = groupPackages([P("x1", "B", 5, 100, []), P("a2", "A", 2, 300, []), P("a1", "A", 2, 200, []), P("n", "", null, 1, [])]);
  assert.deepEqual(g.map((x) => x.name), ["A", "B", "Other packages"]);
  assert.deepEqual(g[0].variants.map((v) => v.id), ["a1", "a2"]);
});

test("comparison table: inclusion union with ticks, max 3 columns", () => {
  const c = buildComparison([P("a", "g", 1, 1, ["HbA1c", "ECG"]), P("b", "g", 1, 1, ["hba1c"]), P("c", "g", 1, 1, []), P("d", "g", 1, 1, ["Extra"])]);
  assert.equal(c.variants.length, 3);
  assert.deepEqual(c.inclusions.map((i) => [i.label, i.has]), [["HbA1c", [true, true, false]], ["ECG", [true, false, false]]]);
});

test("moreCount and promo exactly as supplied", () => {
  assert.equal(moreCount({ contents: new Array(12).fill("t"), test_count: 18 }), 6);
  assert.equal(moreCount({ contents: ["a"], test_count: 1 }), 0);
  assert.equal(moreCount({ contents: ["a"], test_count: null }), 0);
  assert.deepEqual(promoLines(null), []);
  assert.deepEqual(promoLines("Save big"), ["Save big"]);
  assert.deepEqual(promoLines({ label: " Deal ", individual_price: 5 }), ["Deal"]);
});

test("normalises the hub package shape", () => {
  const d = normaliseCatalogue({ items: [{ type: "package", id: "g--v", code: null, name: "N", price: 10, group_name: "G", display_order: 2, description: "d", promo: null, key_inclusions: ["A", " "], home_collection: null, fasting: null, contents: { count: 20, parameters: 50, tests: ["t1", "t2"] } }, { type: "test", id: "CBC", code: "CBC", name: "CBC", price: 5, home_collection: true, fasting: false, popular: true, contents: null }] });
  const p = d.packages[0];
  assert.equal(p.code, "");
  assert.equal(p.home_collection, null);
  assert.equal(p.fasting, null);
  assert.deepEqual([p.test_count, p.parameter_count, p.contents.length, p.display_order], [20, 50, 2, 2]);
  assert.deepEqual(p.key_inclusions, ["A"]);
  assert.equal(p.promo, null);
  assert.equal(d.tests[0].popular, true);
});

test("slug handling: decode, case-insensitive test codes, bad input", () => {
  assert.equal(safeDecode("a%20b"), "a b");
  assert.equal(safeDecode("%E0%A4%A"), "%E0%A4%A");
  assert.equal(validSlug(""), false);
  assert.equal(validSlug("x".repeat(500)), false);
  const tests = [{ id: "CBC", code: "CBC", type: "test" }];
  assert.equal(findTest(tests, "cbc"), tests[0]);
  assert.equal(findTest(tests, "nope"), null);
  assert.equal(findTest(tests, "%"), null);
  const pk = [{ id: "grp--v1", type: "package" }];
  assert.equal(findPackage(pk, "grp--v1"), pk[0]);
  assert.equal(findPackage(pk, "grp--v2"), null);
  assert.equal(detailPath({ type: "test", code: "A/B", id: "x" }), "/tests/A%2FB");
  assert.equal(detailPath(pk[0]), "/packages/grp--v1");
});

test("unavailable catalogue: no static params, noindex, unavailable state; fixture is noindex too", () => {
  const down = { tests: [], packages: [], unavailable: true, fixture: false };
  assert.deepEqual(staticParams(down, "package"), []);
  assert.deepEqual(staticParams(down, "test"), []);
  assert.equal(resolveDetail(down, "test", "CBC").status, "unavailable");
  assert.deepEqual(detailRobots(down), { index: false, follow: true });
  const live = { tests: [{ id: "CBC", code: "CBC", type: "test" }], packages: [{ id: "g--v", type: "package" }], unavailable: false, fixture: false };
  assert.deepEqual(staticParams(live, "test"), [{ code: "CBC" }]);
  assert.deepEqual(staticParams(live, "package"), [{ slug: "g--v" }]);
  assert.equal(resolveDetail(live, "test", "zzz").status, "notfound");
  assert.equal(resolveDetail(live, "test", "cbc").status, "ok");
  assert.equal(detailRobots(live), undefined);
  assert.deepEqual(detailRobots({ ...live, fixture: true }), { index: false, follow: true });
});

test("related tests exclude self, cap, deterministic", () => {
  const ts = ["A", "B", "C", "D"].map((c, i) => ({ id: c, code: c, name: c, fasting: i === 2, popular: i === 3, type: "test" }));
  const r = relatedTests(ts, ts[0], 2);
  assert.equal(r.length, 2);
  assert.ok(!r.some((t) => t.code === "A"));
  assert.deepEqual(r.map((t) => t.code), ["D", "B"]);
});

test("sitemap entries: detail URLs, soft-fail on error or unavailable", async () => {
  const cat = { tests: [{ id: "CBC", code: "CBC", type: "test" }], packages: [{ id: "g--v", type: "package" }], unavailable: false };
  const ok = await catalogueSitemapEntries(async () => cat, SITE_URL);
  assert.deepEqual(ok.map((e) => e.url), [`${SITE_URL}/packages/g--v`, `${SITE_URL}/tests/CBC`]);
  assert.deepEqual(await catalogueSitemapEntries(async () => { throw new Error("boom"); }, SITE_URL), []);
  assert.deepEqual(await catalogueSitemapEntries(async () => ({ ...cat, unavailable: true }), SITE_URL), []);
  assert.deepEqual(await catalogueSitemapEntries(async () => null, SITE_URL), []);
});

test("JSON-LD: ItemList points at detail URLs; breadcrumbs only, no offer markup", () => {
  const items = [{ type: "test", code: "CBC", id: "CBC", name: "CBC", price: 5 }];
  const il = itemListJsonLd("/tests", items, detailPath);
  assert.equal(il.itemListElement[0].url, `${SITE_URL}/tests/CBC`);
  const s = JSON.stringify(il) + JSON.stringify(breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Tests", path: "/tests" }]));
  assert.ok(!/offer|price|rating|review/i.test(s));
  assert.equal(breadcrumbJsonLd([{ name: "Home", path: "/" }]).itemListElement[0].item, `${SITE_URL}/`);
});
