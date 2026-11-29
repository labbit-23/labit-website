import test from "node:test";
import assert from "node:assert/strict";
import { buildAppUrl, decodeCart, encodeCart } from "./handoff.js";

const good = encodeCart([{ k: "t", n: "CBC", c: "CBC01" }, { k: "p", n: "Full body", c: "PKG-1" }]);

test("round trip", () => {
  assert.deepEqual(decodeCart(good), [{ k: "t", n: "CBC", c: "CBC01" }, { k: "p", n: "Full body", c: "PKG-1" }]);
});
test("rejects garbage", () => {
  assert.equal(decodeCart("!!!"), null);
  assert.equal(decodeCart(encodeCart([])), null);
  assert.equal(decodeCart(encodeCart([{ k: "x", n: "a" }])), null);
  assert.equal(decodeCart(encodeCart([{ k: "t", n: "" }])), null);
  assert.equal(decodeCart(encodeCart([{ k: "t", n: "a", c: "bad code<" }])), null);
  assert.equal(decodeCart(encodeCart(Array.from({ length: 21 }, () => ({ k: "t", n: "a" })))), null);
  assert.equal(decodeCart(undefined), null);
});
test("strips unknown fields", () => {
  assert.deepEqual(decodeCart(encodeCart([{ k: "t", n: "a", price: 1 }])), [{ k: "t", n: "a" }]);
});
test("builds url", () => {
  const u = buildAppUrl({ appUrl: "https://app.labit.online/", cart: good, visit: "home", pin: "500001", token: "lb1.1.abc" });
  assert.ok(u.startsWith("https://app.labit.online/start/#cart="));
  assert.ok(!u.split("#")[0].includes("lb="), "token must not be in the query string");
  assert.ok(u.includes("&lb=lb1.1.abc"));
  assert.ok(u.endsWith("&visit=home&pin=500001&lb=lb1.1.abc"));
});
test("fails on bad visit/pin/token", () => {
  const base = { appUrl: "https://a", cart: good, token: "t" };
  assert.equal(buildAppUrl({ ...base, visit: "x" }), null);
  assert.equal(buildAppUrl({ ...base, visit: "home", pin: "12345" }), null);
  assert.equal(buildAppUrl({ ...base, visit: "centre", pin: "500001" }), null);
  assert.equal(buildAppUrl({ ...base, visit: "home", token: "" }), null);
  assert.notEqual(buildAppUrl({ ...base, visit: "centre" }), null);
});
