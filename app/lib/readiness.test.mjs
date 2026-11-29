import test from "node:test";
import assert from "node:assert/strict";
import { showPreview, leadsReady, joinReady, bookReady } from "./readiness.js";

test("nothing configured: nothing ready", () => {
  const e = {};
  assert.deepEqual([showPreview(e), leadsReady(e), joinReady(e), bookReady(e)], [false, false, false, false]);
});
test("each feature follows its own env var", () => {
  assert.ok(leadsReady({ WEBSITE_LEAD_TOKEN: "x" }));
  assert.ok(leadsReady({ RESEND_API_KEY: "x" }));
  assert.ok(!leadsReady({ PHLEBO_INTEREST_TOKEN: "x" }));
  assert.ok(joinReady({ PHLEBO_INTEREST_TOKEN: "x" }) && !joinReady({ WEBSITE_LEAD_TOKEN: "x" }));
  assert.ok(bookReady({ LABIT_ENTRY_SECRET: "x" }) && !bookReady({ RESEND_API_KEY: "x" }));
});
test("preview or SHOW_ALL makes everything ready", () => {
  for (const e of [{ VERCEL_ENV: "preview" }, { SHOW_ALL: "1" }]) {
    assert.ok(showPreview(e) && leadsReady(e) && joinReady(e) && bookReady(e));
  }
  assert.ok(!leadsReady({ VERCEL_ENV: "production" }));
});
