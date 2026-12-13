import test from "node:test";
import assert from "node:assert/strict";
import { externalReferrer, looksLikePII, newSessionId, parseCampaign, pathExcluded, sanitizeData, sanitizeEvent, trackingDisabled } from "./analyticsCore.js";
import { _resetEventRateLimit, forwardEvent, goRedirectEvent, handleEvent } from "./analyticsServer.js";

const sid = "abcdefgh12345678";
const ev = (o = {}) => ({ event_name: "page_view", session_id: sid, page_path: "/tests", ...o });

test("sanitizeData keeps only allowlisted, well-formed keys", () => {
  assert.deepEqual(sanitizeData({ kind: "patient_callback", item_type: "test", item_code: "CBC-01", count: 3, source_page: "/cart", name: "Ravi", q: "x" }),
    { kind: "patient_callback", item_type: "test", item_code: "CBC-01", count: 3, source_page: "/cart" });
  assert.deepEqual(sanitizeData({ item_type: "weird", count: -1, source_page: "cart", kind: "Has Space" }), {});
  assert.deepEqual(sanitizeData({ count: 1.5 }), {});
  assert.deepEqual(sanitizeData(null), {});
  assert.deepEqual(sanitizeData([1]), {});
});
test("PII values are rejected", () => {
  assert.ok(looksLikePII("9876543210"));
  assert.ok(looksLikePII("+91 98765-43210"));
  assert.ok(looksLikePII("a@b.co"));
  assert.ok(!looksLikePII("CBC-01"));
  assert.deepEqual(sanitizeData({ item_code: "9876543210", kind: "a@b" }), {});
  assert.equal(sanitizeEvent(ev({ utm_source: "9876543210" })).utm_source, "");
  assert.equal(sanitizeEvent(ev({ utm_source: "news" })).utm_source, "news");
  assert.equal(sanitizeEvent(ev({ page_path: "/x/9876543210" })).page_path, "");
});
test("sanitizeEvent validates name, session, strips query and referrer query", () => {
  assert.equal(sanitizeEvent(ev({ event_name: "evil" })), null);
  assert.equal(sanitizeEvent(ev({ session_id: "short" })), null);
  assert.equal(sanitizeEvent(null), null);
  const c = sanitizeEvent(ev({ page_path: "/tests?q=secret", referrer: "https://google.com/search?q=me@x.com", gclid: "Cj0-_x", data: { count: 2, junk: 1 } }));
  assert.equal(c.page_path, "/tests");
  assert.equal(c.referrer, "https://google.com/search");
  assert.equal(c.gclid, "Cj0-_x");
  assert.deepEqual(c.payload, { count: 2 });
});
test("DNT / GPC skip logic", () => {
  assert.equal(trackingDisabled({ doNotTrack: "1" }), true);
  assert.equal(trackingDisabled({ globalPrivacyControl: true }), true);
  assert.equal(trackingDisabled({ doNotTrack: "0" }), false);
  assert.equal(trackingDisabled({}), false);
  assert.equal(trackingDisabled(undefined), false);
});
test("campaign, referrer, path helpers", () => {
  assert.deepEqual(parseCampaign("?utm_source=wa&utm_medium=x&gclid=abc&other=1&fbclid=<bad>"), { utm_source: "wa", utm_medium: "x", gclid: "abc" });
  assert.equal(externalReferrer("https://labit.online/a", "labit.online"), "");
  assert.equal(externalReferrer("https://google.com/", "labit.online"), "https://google.com/");
  assert.equal(externalReferrer("", "labit.online"), "");
  assert.match(newSessionId(), /^[a-z0-9]{20}$/);
});

test("analytics includes Connections and excludes API and legacy demo paths", () => {
  for (const path of ["/api", "/api/analytics/event", "/demo", "/demo/dexa"]) {
    assert.equal(pathExcluded(path), true, path);
  }
  for (const path of ["/connections", "/connections/", "/demos"]) {
    assert.equal(pathExcluded(path), false, path);
  }
});

const okFetch = (calls) => async (url, init) => { calls.push({ url, init }); return { ok: true }; };

test("no token: no-op, no network", () => {
  _resetEventRateLimit();
  const calls = [];
  const r = handleEvent({ text: JSON.stringify(ev()), env: {}, fetchImpl: okFetch(calls) });
  assert.equal(r.status, 204); assert.equal(r.work, null); assert.equal(calls.length, 0);
});
test("token set: forwards sanitised body with header and hub URL", async () => {
  _resetEventRateLimit();
  const calls = [];
  const r = handleEvent({ text: JSON.stringify(ev({ data: { count: 1, name: "x" } })), ip: "1.2.3.4", userAgent: "UA", env: { WEBSITE_EVENT_TOKEN: "t", HUB_BASE_URL: "https://hub.test/" }, fetchImpl: okFetch(calls) });
  assert.equal(r.status, 204);
  assert.equal(await r.work, true);
  assert.equal(calls[0].url, "https://hub.test/api/internal/website-event");
  assert.equal(calls[0].init.headers["x-internal-token"], "t");
  const b = JSON.parse(calls[0].init.body);
  assert.equal(b.client_ip, "1.2.3.4"); assert.equal(b.user_agent, "UA"); assert.deepEqual(b.payload, { count: 1 });
});
test("forward failure and bad input still 204, never throw", async () => {
  _resetEventRateLimit();
  const env = { WEBSITE_EVENT_TOKEN: "t" };
  const boom = async () => { throw new Error("down"); };
  const r = handleEvent({ text: JSON.stringify(ev()), env, fetchImpl: boom });
  assert.equal(r.status, 204); assert.equal(await r.work, false);
  assert.equal(handleEvent({ text: "{not json", env, fetchImpl: boom }).work, null);
  assert.equal(handleEvent({ text: "x".repeat(5000), env, fetchImpl: boom }).work, null);
  assert.equal(handleEvent({ text: JSON.stringify(ev({ event_name: "nope" })), env, fetchImpl: boom }).work, null);
  assert.equal(await forwardEvent(sanitizeEvent(ev()), { env, fetchImpl: async () => ({ ok: false }) }), false);
});
test("rate limit drops excess events", () => {
  _resetEventRateLimit();
  const env = { WEBSITE_EVENT_TOKEN: "t" };
  let forwarded = 0;
  for (let i = 0; i < 130; i++) if (handleEvent({ text: JSON.stringify(ev()), ip: "9.9.9.9", env, fetchImpl: async () => ({ ok: true }), now: 1000 }).work) forwarded++;
  assert.equal(forwarded, 120);
});
test("go_redirect helper never throws and is a no-op without token", async () => {
  assert.equal(goRedirectEvent({ headers: null, env: {} }), null);
  const env = { WEBSITE_EVENT_TOKEN: "t" };
  assert.equal(goRedirectEvent({ headers: { get() { throw new Error("x"); } }, visit: "home", env, fetchImpl: async () => { throw new Error("y"); } }) instanceof Promise, true);
  assert.equal(await goRedirectEvent({ headers: { get() { throw new Error("x"); } }, env, fetchImpl: async () => { throw new Error("y"); } }), false);
  assert.equal(goRedirectEvent({ headers: null, env: null }), null);
});
