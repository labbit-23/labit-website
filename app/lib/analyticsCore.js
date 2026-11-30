// Pure helpers shared by the browser tracker and the server route. No I/O, no cookies, no storage.
// Privacy contract: only allowlisted event names and data keys; no free text, no phone numbers or emails, ever.

export const EVENT_NAMES = [
  "page_view", "view_item", "add_to_cart", "remove_from_cart", "begin_checkout", "go_redirect",
  "lead_submit", "join_submit", "call_click", "whatsapp_click", "compare_packages",
];
export const DATA_KEYS = ["kind", "item_type", "item_code", "count", "source_page"];
export const CAMPAIGN_KEYS = ["utm_source", "utm_medium", "utm_campaign", "gclid", "fbclid"];

const SESSION_RE = /^[a-z0-9]{8,64}$/;
const KIND_RE = /^[a-z_]{1,32}$/;
const CODE_RE = /^[A-Za-z0-9._\-/]{1,40}$/;
const PATH_RE = /^\/[A-Za-z0-9/_\-.~%]{0,199}$/;
const UTM_RE = /^[A-Za-z0-9_\-.~+ ]{1,100}$/;
const CLICKID_RE = /^[A-Za-z0-9_\-.]{1,200}$/;

const isStr = (v) => typeof v === "string";

// Looks like a phone number (7+ digits once separators are ignored) or an email address.
export function looksLikePII(v) {
  if (!isStr(v)) return false;
  if (v.includes("@")) return true;
  const digits = v.replace(/[\s\-().+]/g, "");
  return /\d{7,}/.test(digits);
}

export function sanitizeData(input) {
  const out = {};
  if (!input || typeof input !== "object" || Array.isArray(input)) return out;
  for (const k of DATA_KEYS) {
    if (!Object.hasOwn(input, k)) continue;
    const v = input[k];
    if (k === "count") {
      if (typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 99) out.count = v;
    } else if (isStr(v) && !looksLikePII(v)) {
      if (k === "item_type" && (v === "test" || v === "package")) out.item_type = v;
      else if (k === "kind" && KIND_RE.test(v)) out.kind = v;
      else if (k === "item_code" && CODE_RE.test(v)) out.item_code = v;
      else if (k === "source_page" && PATH_RE.test(v)) out.source_page = v;
    }
  }
  return out;
}

export function sanitizePath(p) {
  if (!isStr(p)) return "";
  const path = p.split(/[?#]/)[0];
  return PATH_RE.test(path) && !looksLikePII(path) ? path : "";
}

// Keep origin + path only (no query string, which could carry anything).
export function sanitizeReferrer(r) {
  if (!isStr(r) || !r) return "";
  try {
    const u = new URL(r);
    if (u.protocol !== "http:" && u.protocol !== "https:") return "";
    const s = `${u.origin}${u.pathname}`.slice(0, 200);
    return looksLikePII(s) ? "" : s;
  } catch {
    return "";
  }
}

// Returns a clean event or null. Never throws.
export function sanitizeEvent(body) {
  try {
    if (!body || typeof body !== "object" || Array.isArray(body)) return null;
    if (!isStr(body.event_name) || !EVENT_NAMES.includes(body.event_name)) return null;
    if (!isStr(body.session_id) || !SESSION_RE.test(body.session_id)) return null;
    const ev = {
      event_name: body.event_name,
      session_id: body.session_id,
      page_path: sanitizePath(body.page_path),
      referrer: sanitizeReferrer(body.referrer),
      payload: sanitizeData(body.data),
    };
    for (const k of CAMPAIGN_KEYS) {
      const v = body[k];
      const re = k.startsWith("utm_") ? UTM_RE : CLICKID_RE;
      ev[k] = isStr(v) && re.test(v) && (k.startsWith("utm_") ? !looksLikePII(v) : true) ? v : "";
    }
    return ev;
  } catch {
    return null;
  }
}

// Do Not Track / Global Privacy Control: skip everything.
export function trackingDisabled(nav) {
  try {
    if (!nav) return false;
    return nav.doNotTrack === "1" || nav.globalPrivacyControl === true;
  } catch {
    return false;
  }
}

// Campaign params from a location.search string.
export function parseCampaign(search) {
  const out = {};
  try {
    const sp = new URLSearchParams(search || "");
    for (const k of CAMPAIGN_KEYS) {
      const v = sp.get(k);
      const re = k.startsWith("utm_") ? UTM_RE : CLICKID_RE;
      if (v && re.test(v)) out[k] = v;
    }
  } catch { /* ignore */ }
  return out;
}

// Referrer only when it comes from another host.
export function externalReferrer(referrer, host) {
  try {
    if (!referrer) return "";
    const u = new URL(referrer);
    return u.host === host ? "" : sanitizeReferrer(referrer);
  } catch {
    return "";
  }
}

export function pathExcluded(pathname) {
  return /^\/(api|demo)(\/|$)/.test(pathname || "");
}

export function newSessionId(rand = Math.random) {
  let s = "";
  while (s.length < 20) s += Math.floor(rand() * 36).toString(36);
  return s;
}
