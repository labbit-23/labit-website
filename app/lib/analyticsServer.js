// Server-side forwarding of sanitised analytics events to the hub. Never throws; no-op without WEBSITE_EVENT_TOKEN.
import { sanitizeEvent } from "./analyticsCore.js";

const MAX_BODY = 4096;
const hits = new Map();
export function eventRateLimited(ip, now = Date.now(), { max = 120, windowMs = 60 * 1000 } = {}) {
  const arr = (hits.get(ip) || []).filter((t) => now - t < windowMs);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  return arr.length > max;
}
export function _resetEventRateLimit() { hits.clear(); }

export function clientIpFrom(getHeader) {
  try {
    const fwd = getHeader("x-forwarded-for");
    return ((fwd ? String(fwd).split(",")[0].trim() : getHeader("x-real-ip")) || "unknown").slice(0, 64);
  } catch {
    return "unknown";
  }
}

// POST a clean event to the hub. Resolves true/false, never rejects.
export async function forwardEvent(clean, { userAgent = "", clientIp = "", env = process.env, fetchImpl = globalThis.fetch } = {}) {
  try {
    const token = env.WEBSITE_EVENT_TOKEN;
    if (!token || !clean) return false;
    const base = (env.HUB_BASE_URL || "https://lab.sdrc.in").replace(/\/+$/, "");
    const r = await fetchImpl(`${base}/api/internal/website-event`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-internal-token": token },
      body: JSON.stringify({
        event_name: clean.event_name, session_id: clean.session_id, page_path: clean.page_path, referrer: clean.referrer,
        utm_source: clean.utm_source || "", utm_medium: clean.utm_medium || "", utm_campaign: clean.utm_campaign || "",
        gclid: clean.gclid || "", fbclid: clean.fbclid || "",
        payload: clean.payload || {}, user_agent: String(userAgent || "").slice(0, 300), client_ip: clientIp,
      }),
      signal: AbortSignal.timeout(2000),
    });
    return !!(r && r.ok);
  } catch {
    return false;
  }
}

// Route logic. Always { status: 204 }; `work` is a promise (forwarding) the caller may hand to after(), or null.
export function handleEvent({ text, ip = "unknown", userAgent = "", env = process.env, fetchImpl, now = Date.now() }) {
  const res = { status: 204, work: null };
  try {
    if (!env.WEBSITE_EVENT_TOKEN) return res;
    if (typeof text !== "string" || text.length > MAX_BODY) return res;
    if (eventRateLimited(ip, now)) return res;
    const clean = sanitizeEvent(JSON.parse(text));
    if (!clean) return res;
    res.work = forwardEvent(clean, { userAgent, clientIp: ip === "unknown" ? "" : ip, env, fetchImpl });
  } catch { /* swallow */ }
  return res;
}

// Server-originated go_redirect. Fire-and-forget safe: returns a promise that never rejects, or null. Never throws.
export function goRedirectEvent({ headers, visit, env = process.env, fetchImpl } = {}) {
  try {
    if (!env.WEBSITE_EVENT_TOKEN) return null;
    const get = (n) => { try { return headers.get(n); } catch { return null; } };
    const rand = Array.from({ length: 20 }, () => Math.floor(Math.random() * 36).toString(36)).join("");
    const clean = sanitizeEvent({
      event_name: "go_redirect", session_id: rand, page_path: "/go",
      data: visit === "home" || visit === "centre" ? { kind: visit } : {},
    });
    return forwardEvent(clean, { userAgent: get("user-agent") || "", clientIp: clientIpFrom(get), env, fetchImpl });
  } catch {
    return null;
  }
}
