import test from "node:test";
import assert from "node:assert/strict";
import { handleLead, validateLead, _resetRateLimit } from "./leads.js";

const good = () => ({ kind: "patient_callback", name: "Asha Rao", phone: "+91 98491 10001", email: "", city: "Hyderabad", message: "Call me", details: { visit: "home", pincode: "500003", items: [{ n: "CBC", c: "T1" }] }, consent: true, website: "" });
const ENV = { WEBSITE_LEAD_TOKEN: "tok", RESEND_API_KEY: "rk", MAIL_FROM: "Labit <no@labit.online>" };
function fake({ hub = "ok", mail = "ok" } = {}) {
  const calls = [];
  const f = async (u, o) => {
    calls.push({ u, o });
    if (u.includes("website-lead")) { if (hub === "down") throw new Error("down"); return hub === "ok" ? { ok: true, json: async () => ({ ok: true, ref: "WL-1" }) } : { ok: false, status: 500 }; }
    if (u.includes("resend")) { if (mail === "down") return { ok: false, status: 500 }; return { ok: true, json: async () => ({ id: "m" }) }; }
    return { ok: true, json: async () => ({ success: true }) };
  };
  f.calls = calls;
  return f;
}
test.beforeEach(() => _resetRateLimit());

test("both succeed: ref returned, hub payload and email shaped", async () => {
  const f = fake();
  const r = await handleLead({ body: good(), ip: "1.1.1.1", env: ENV, fetchImpl: f });
  assert.equal(r.status, 200);
  assert.deepEqual(r.body, { ok: true, ref: "WL-1" });
  const hub = f.calls.find((c) => c.u.includes("website-lead"));
  assert.equal(hub.u, "https://lab.sdrc.in/api/internal/website-lead");
  assert.equal(hub.o.headers["x-internal-token"], "tok");
  const sent = JSON.parse(hub.o.body);
  assert.equal(sent.phone, "9849110001");
  assert.equal(sent.website, "");
  assert.equal("turnstile_token" in sent, false);
  const mail = JSON.parse(f.calls.find((c) => c.u.includes("resend")).o.body);
  assert.deepEqual(mail.to, ["hello@labit.online"]);
  assert.equal(mail.subject, "[Labit lead] Patient call back request");
  assert.ok(mail.text.includes("Saved in hub: yes (ref WL-1)"));
});
test("hub fails, email ok => ok, email says NO", async () => {
  const f = fake({ hub: "down" });
  const r = await handleLead({ body: { ...good(), email: "a@b.in" }, ip: "1.1.1.2", env: ENV, fetchImpl: f });
  assert.deepEqual(r.body, { ok: true });
  const mail = JSON.parse(f.calls.find((c) => c.u.includes("resend")).o.body);
  assert.ok(mail.text.includes("Saved in hub: NO"));
  assert.equal(mail.reply_to, "a@b.in");
});
test("email skipped (no key) + hub ok => ok", async () => {
  const f = fake();
  const r = await handleLead({ body: good(), ip: "1.1.1.3", env: { WEBSITE_LEAD_TOKEN: "tok" }, fetchImpl: f });
  assert.equal(r.status, 200);
  assert.equal(f.calls.some((c) => c.u.includes("resend")), false);
});
test("both fail => 503", async () => {
  assert.equal((await handleLead({ body: good(), ip: "1.1.1.4", env: ENV, fetchImpl: fake({ hub: "bad", mail: "down" }) })).status, 503);
  assert.equal((await handleLead({ body: good(), ip: "1.1.1.5", env: {}, fetchImpl: fake() })).status, 503);
});
test("honeypot ok without delivery", async () => {
  const f = fake();
  const r = await handleLead({ body: { ...good(), website: "http://spam" }, ip: "1.1.1.6", env: ENV, fetchImpl: f });
  assert.equal(r.status, 200);
  assert.equal(f.calls.length, 0);
});
test("validation matrix", () => {
  assert.equal(validateLead(good()).ok, true);
  assert.equal(validateLead({ ...good(), phone: "", email: "x@y.in" }).ok, true);
  const items21 = Array.from({ length: 21 }, () => ({ n: "a" }));
  for (const patch of [{ kind: "nope" }, { name: "A" }, { phone: "12345" }, { phone: "", email: "" }, { phone: "", email: "bad" }, { consent: false },
    { message: "a".repeat(1001) }, { extra: 1 }, { details: { x: 1 } }, { details: { items: items21 } }, { details: { pincode: "12" } }, { details: { visit: "air" } },
    { details: { items: [{ n: "a", z: 1 }] } }, { city: "c".repeat(81) }]) {
    assert.equal(validateLead({ ...good(), ...patch }).ok, false, JSON.stringify(patch).slice(0, 50));
  }
  assert.equal(validateLead(null).ok, false);
  assert.equal(validateLead({ ...good(), phone: "5849110001" }).ok, false);
});
test("rate limit 8 per window", async () => {
  const f = fake();
  let last;
  for (let i = 0; i < 9; i++) last = await handleLead({ body: good(), ip: "9.9.9.9", env: ENV, fetchImpl: f });
  assert.equal(last.status, 429);
});
test("turnstile enforced when secret set", async () => {
  const f = async (u) => ({ ok: true, json: async () => ({ success: !u.includes("challenges") }) });
  assert.equal((await handleLead({ body: { ...good(), turnstile_token: "t" }, ip: "4.4.4.4", env: { ...ENV, TURNSTILE_SECRET: "s" }, fetchImpl: f })).status, 400);
  assert.equal((await handleLead({ body: good(), ip: "4.4.4.5", env: { ...ENV, TURNSTILE_SECRET: "s" }, fetchImpl: fake() })).status, 400);
});
test("lead content never logged", async () => {
  const seen = [];
  const orig = {};
  for (const m of ["log", "error", "warn", "info", "debug"]) { orig[m] = console[m]; console[m] = (...a) => seen.push(a.join(" ")); }
  try {
    await handleLead({ body: { ...good(), name: "Zed Secretname" }, ip: "5.5.5.5", env: ENV, fetchImpl: fake({ hub: "down", mail: "down" }) });
  } finally { Object.assign(console, orig); }
  assert.equal(seen.length, 0);
});
