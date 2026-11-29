import test from "node:test";
import assert from "node:assert/strict";
import { normaliseCatalogue, matchesQuery } from "./catalogue.js";

test("normalises tests and packages, drops junk", () => {
  const d = normaliseCatalogue({ tests: [{ id: 1, name: "CBC", price: "350", home_collection: true }, { name: "" }], packages: [{ code: "P", name: "Pkg", price: 0, contents: "A, B" }] });
  assert.equal(d.tests.length, 1);
  assert.equal(d.tests[0].price, 350);
  assert.equal(d.packages[0].price, null);
  assert.deepEqual(d.packages[0].contents, ["A", "B"]);
});
test("accepts items array", () => {
  const d = normaliseCatalogue({ items: [{ id: 1, name: "X", type: "package" }, { id: 2, name: "Y" }] });
  assert.equal(d.packages.length, 1);
  assert.equal(d.tests.length, 1);
});
test("query match", () => {
  assert.ok(matchesQuery({ name: "Lipid Profile", code: "LIPID" }, "lip"));
  assert.ok(!matchesQuery({ name: "CBC", code: "" }, "lip"));
});

import { fixtureAllowed } from "./catalogue.js";
test("fixture decision: never in production unless CATALOGUE_FIXTURE=1", () => {
  assert.equal(fixtureAllowed({ NODE_ENV: "production" }), false);
  assert.equal(fixtureAllowed({ NODE_ENV: "production", VERCEL_ENV: "production" }), false);
  assert.equal(fixtureAllowed({ NODE_ENV: "development" }), true);
  assert.equal(fixtureAllowed({ NODE_ENV: "production", VERCEL_ENV: "preview" }), true);
  assert.equal(fixtureAllowed({ NODE_ENV: "production", VERCEL_ENV: "production", CATALOGUE_FIXTURE: "1" }), true);
  assert.equal(fixtureAllowed({}), true);
});
