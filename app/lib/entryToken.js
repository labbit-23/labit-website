// Entry token: proves to the Labit hub/app that a link came from labit.online.
// Format: lb1.<unix_seconds>.<base64url(HMAC_SHA256(secret, "labit|" + unix_seconds))>
// Server side only. The token is not secret (it travels in a URL) but the key must never leave the server.
import { createHmac } from "node:crypto";

export function signEntryToken(secret, nowSeconds = Math.floor(Date.now() / 1000)) {
  if (typeof secret !== "string" || secret.length < 8) throw new Error("entry secret missing or too short");
  if (!Number.isInteger(nowSeconds) || nowSeconds <= 0) throw new Error("invalid timestamp");
  const mac = createHmac("sha256", secret).update(`labit|${nowSeconds}`).digest("base64url");
  return `lb1.${nowSeconds}.${mac}`;
}
