import test from "node:test";
import assert from "node:assert/strict";
import { sendMail, escapeHtml, renderLeadEmail } from "./mail.js";

const okFetch = () => { const calls = []; const f = async (u, o) => { calls.push({ u, o }); return { ok: true, status: 200, json: async () => ({ id: "m1" }) }; }; f.calls = calls; return f; };
const msg = { to: "a@b.in", subject: "Hi\r\nBcc: x@y.in", text: "body" };

test("no api key skips without network", async () => {
  const f = okFetch();
  assert.deepEqual(await sendMail(msg, { env: {}, fetchImpl: f }), { ok: false, skipped: true });
  assert.equal(f.calls.length, 0);
});
test("sends via Resend with bearer, strips CRLF, reply_to", async () => {
  const f = okFetch();
  const r = await sendMail({ ...msg, replyTo: "p@q.in" }, { env: { RESEND_API_KEY: "k", MAIL_FROM: "Labit <no@labit.online>" }, fetchImpl: f });
  assert.deepEqual(r, { ok: true, id: "m1" });
  assert.equal(f.calls[0].u, "https://api.resend.com/emails");
  assert.equal(f.calls[0].o.headers.authorization, "Bearer k");
  const p = JSON.parse(f.calls[0].o.body);
  assert.equal(p.subject.includes("\n"), false);
  assert.equal(p.reply_to, "p@q.in");
  assert.equal(p.from, "Labit <no@labit.online>");
});
test("invalid addresses and missing from are rejected, never throw", async () => {
  const env = { RESEND_API_KEY: "k", MAIL_FROM: "no@labit.online" };
  const f = okFetch();
  assert.equal((await sendMail({ ...msg, to: "bad" }, { env, fetchImpl: f })).ok, false);
  assert.equal((await sendMail(msg, { env: { RESEND_API_KEY: "k" }, fetchImpl: f })).ok, false);
  assert.equal(f.calls.length, 0);
  assert.equal((await sendMail(null, { env, fetchImpl: f })).ok, false);
});
test("provider error and thrown fetch become results", async () => {
  const env = { RESEND_API_KEY: "k", MAIL_FROM: "no@labit.online" };
  assert.equal((await sendMail(msg, { env, fetchImpl: async () => ({ ok: false, status: 500 }) })).ok, false);
  const r = await sendMail(msg, { env, fetchImpl: async () => { throw new Error("secret@x.in"); } });
  assert.equal(r.ok, false);
  assert.equal(JSON.stringify(r).includes("secret"), false);
});
test("escapeHtml and renderLeadEmail escape and truncate", () => {
  assert.equal(escapeHtml(`<a href="x">&'`), "&lt;a href=&quot;x&quot;&gt;&amp;&#39;");
  const { text, html } = renderLeadEmail({ title: "T<b>", rows: [["Name", "<script>x</script>"], ["Msg", "a".repeat(5000)]], footer: "f" });
  assert.equal(html.includes("<script>"), false);
  assert.ok(html.includes("&lt;script&gt;"));
  assert.ok(text.includes("Name: <script>x</script>"));
  assert.ok(text.length < 4500);
});
