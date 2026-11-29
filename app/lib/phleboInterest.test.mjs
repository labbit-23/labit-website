import test from "node:test";
import assert from "node:assert/strict";
import { handleApplication, validateApplication, _resetRateLimit } from "./phleboInterest.js";

const good = () => ({
  name: "Asha Rao", phone: "+91 98491 10001", pincodes: ["500003", "500009"], availability: ["morning", "on_call"],
  experience_years: 3, qualification: "dmlt_bmlt", vehicle: "bike", can_batch_and_deliver: true,
  languages: ["telugu", "english"], notes: "", consent: true, website: "",
});
const ENV = { PHLEBO_INTEREST_TOKEN: "tok" };
const okFetch = () => { const calls = []; const f = async (u, o) => { calls.push({ u, o }); return { ok: true, json: async () => ({ success: true }) }; }; f.calls = calls; return f; };

test.beforeEach(() => _resetRateLimit());

test("valid application normalises phone", () => {
  const v = validateApplication(good());
  assert.equal(v.ok, true);
  assert.equal(v.value.phone, "9849110001");
});
test("rejects bad fields", () => {
  for (const patch of [{ phone: "12345" }, { pincodes: ["50000"] }, { pincodes: [] }, { pincodes: Array.from({ length: 11 }, (_, i) => `50000${i % 10}`.replace(/^0/, "5")) },
    { availability: ["night"] }, { qualification: "x" }, { vehicle: "jet" }, { consent: false }, { notes: "a".repeat(501) }, { experience_years: -1 }, { can_batch_and_deliver: "yes" }, { languages: [] }, { extra: 1 }]) {
    assert.equal(validateApplication({ ...good(), ...patch }).ok, false, JSON.stringify(patch).slice(0, 40));
  }
});
test("forwards to hub with token and exact fields", async () => {
  const f = okFetch();
  const r = await handleApplication({ body: good(), ip: "1.1.1.1", env: ENV, fetchImpl: f });
  assert.equal(r.status, 200);
  assert.equal(f.calls[0].u, "https://lab.sdrc.in/api/internal/phlebo-interest");
  assert.equal(f.calls[0].o.headers["x-internal-token"], "tok");
  const sent = JSON.parse(f.calls[0].o.body);
  assert.equal(sent.phone, "9849110001");
  assert.equal(sent.consent, true);
  assert.equal("turnstile_token" in sent, false);
});
test("honeypot responds ok without forwarding", async () => {
  const f = okFetch();
  const r = await handleApplication({ body: { ...good(), website: "http://spam" }, ip: "2.2.2.2", env: ENV, fetchImpl: f });
  assert.equal(r.status, 200);
  assert.equal(f.calls.length, 0);
});
test("503 when token unset or hub down or hub errors", async () => {
  const f = okFetch();
  assert.equal((await handleApplication({ body: good(), ip: "3.3.3.3", env: {}, fetchImpl: f })).status, 503);
  assert.equal(f.calls.length, 0);
  const down = async () => { throw new Error("x"); };
  assert.equal((await handleApplication({ body: good(), ip: "3.3.3.4", env: ENV, fetchImpl: down })).status, 503);
  const bad = async () => ({ ok: false });
  assert.equal((await handleApplication({ body: good(), ip: "3.3.3.5", env: ENV, fetchImpl: bad })).status, 503);
});
test("turnstile enforced when secret set", async () => {
  const f = async (u) => ({ ok: true, json: async () => ({ success: u.includes("challenges") ? false : true }) });
  const r = await handleApplication({ body: { ...good(), turnstile_token: "t" }, ip: "4.4.4.4", env: { ...ENV, TURNSTILE_SECRET: "s" }, fetchImpl: f });
  assert.equal(r.status, 400);
  const g = okFetch();
  const r2 = await handleApplication({ body: good(), ip: "4.4.4.5", env: { ...ENV, TURNSTILE_SECRET: "s" }, fetchImpl: g });
  assert.equal(r2.status, 400);
  assert.equal(g.calls.length, 0);
});
test("rate limits per IP", async () => {
  const f = okFetch();
  let last;
  for (let i = 0; i < 7; i++) last = await handleApplication({ body: good(), ip: "5.5.5.5", env: ENV, fetchImpl: f });
  assert.equal(last.status, 429);
});
