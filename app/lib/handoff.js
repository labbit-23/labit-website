// Strict validation of the cart that travels from /cart to /go to the app. Pure functions (unit tested).
const CODE_RE = /^[A-Za-z0-9_.\-/]{1,40}$/;
export const MAX_ITEMS = 20;

export function decodeCart(raw) {
  if (typeof raw !== "string" || !/^[A-Za-z0-9_-]{1,8000}$/.test(raw)) return null;
  let arr;
  try {
    arr = JSON.parse(Buffer.from(raw, "base64url").toString("utf8"));
  } catch {
    return null;
  }
  return validateItems(arr);
}

export function validateItems(arr) {
  if (!Array.isArray(arr) || arr.length < 1 || arr.length > MAX_ITEMS) return null;
  const out = [];
  for (const i of arr) {
    if (!i || typeof i !== "object") return null;
    if (i.k !== "t" && i.k !== "p") return null;
    if (typeof i.n !== "string" || !i.n.trim() || i.n.length > 120) return null;
    if (i.c !== undefined && (typeof i.c !== "string" || !CODE_RE.test(i.c))) return null;
    out.push(i.c === undefined ? { k: i.k, n: i.n } : { k: i.k, n: i.n, c: i.c });
  }
  return out;
}

export function encodeCart(items) {
  const json = JSON.stringify(items);
  if (typeof Buffer !== "undefined") return Buffer.from(json, "utf8").toString("base64url");
  const bytes = new TextEncoder().encode(json);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function parseVisit(v) {
  return v === "home" || v === "centre" ? v : null;
}

export function parsePin(p) {
  return typeof p === "string" && /^[1-9][0-9]{5}$/.test(p) ? p : null;
}

// Returns the app URL, or null when anything is invalid. `token` must already be signed.
export function buildAppUrl({ appUrl, cart, visit, pin, token }) {
  const items = decodeCart(cart);
  const v = parseVisit(visit);
  if (!items || !v || !token) return null;
  let p = "";
  if (pin !== undefined && pin !== null && pin !== "") {
    if (v !== "home") return null;
    const pp = parsePin(pin);
    if (!pp) return null;
    p = `&pin=${pp}`;
  }
  const base = String(appUrl).replace(/\/+$/, "");
  // lb rides in the query too so the app's /start reads it as the contract requires; the cart stays in the fragment.
  return `${base}/start/?lb=${encodeURIComponent(token)}#cart=${encodeCart(items)}&visit=${v}${p}&lb=${encodeURIComponent(token)}`;
}
