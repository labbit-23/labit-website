"use client";
// Cookie-free, anonymous analytics. Per-tab random session id in sessionStorage (optional), no cookies, no localStorage.
// Skips everything on Do Not Track / Global Privacy Control. Never throws, never blocks.
import { EVENT_NAMES, externalReferrer, newSessionId, parseCampaign, sanitizeData, trackingDisabled } from "./analyticsCore";

const SID_KEY = "lb_sid";
const CAMP_KEY = "lb_camp";
const ENDPOINT = "/api/analytics/event";
let memSid = "";
let memCamp = null;

function ss() {
  try { return window.sessionStorage; } catch { return null; }
}

function sessionId() {
  try {
    const s = ss();
    const cur = s && s.getItem(SID_KEY);
    if (cur) return cur;
    const id = memSid || newSessionId();
    memSid = id;
    if (s) s.setItem(SID_KEY, id);
    return id;
  } catch {
    memSid = memSid || newSessionId();
    return memSid;
  }
}

// Landing-URL campaign params and external referrer, captured once per session.
function campaign() {
  try {
    const s = ss();
    const raw = s && s.getItem(CAMP_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* fall through */ }
  if (memCamp) return memCamp;
  let c = {};
  try {
    c = parseCampaign(window.location.search);
    const ref = externalReferrer(document.referrer, window.location.host);
    if (ref) c.referrer = ref;
  } catch { /* ignore */ }
  memCamp = c;
  try { const s = ss(); if (s) s.setItem(CAMP_KEY, JSON.stringify(c)); } catch { /* ignore */ }
  return c;
}

export function track(name, data) {
  try {
    if (typeof window === "undefined" || trackingDisabled(navigator)) return;
    if (!EVENT_NAMES.includes(name)) return;
    const c = campaign();
    const body = JSON.stringify({
      event_name: name,
      session_id: sessionId(),
      page_path: window.location.pathname,
      referrer: c.referrer || "",
      utm_source: c.utm_source || "", utm_medium: c.utm_medium || "", utm_campaign: c.utm_campaign || "",
      gclid: c.gclid || "", fbclid: c.fbclid || "",
      data: sanitizeData(data),
    });
    let sent = false;
    try {
      if (typeof navigator.sendBeacon === "function") sent = navigator.sendBeacon(ENDPOINT, new Blob([body], { type: "application/json" }));
    } catch { /* fall back */ }
    if (!sent && typeof fetch === "function") {
      fetch(ENDPOINT, { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true }).catch(() => {});
    }
  } catch { /* analytics must never break the site */ }
}
