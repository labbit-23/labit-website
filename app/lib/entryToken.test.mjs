import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { signEntryToken } from "./entryToken.js";

test("format and HMAC value", () => {
  const t = signEntryToken("test-secret-123", 1700000000);
  assert.match(t, /^lb1\.1700000000\.[A-Za-z0-9_-]{43}$/);
  const expected = createHmac("sha256", "test-secret-123").update("labit|1700000000").digest("base64url");
  assert.equal(t, `lb1.1700000000.${expected}`);
});

test("different secret gives different mac", () => {
  assert.notEqual(signEntryToken("test-secret-123", 1700000000), signEntryToken("test-secret-124", 1700000000));
});

test("defaults to current time", () => {
  const t = signEntryToken("test-secret-123");
  const ts = Number(t.split(".")[1]);
  assert.ok(Math.abs(ts - Date.now() / 1000) < 5);
});

test("rejects bad input", () => {
  assert.throws(() => signEntryToken(undefined, 1700000000));
  assert.throws(() => signEntryToken("", 1700000000));
  assert.throws(() => signEntryToken("short", 1700000000));
  assert.throws(() => signEntryToken("test-secret-123", 1.5));
  assert.throws(() => signEntryToken("test-secret-123", -1));
  assert.throws(() => signEntryToken("test-secret-123", "1700000000"));
});
