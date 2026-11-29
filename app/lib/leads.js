// Lead capture: validation + parallel delivery (hub forward AND email copy). Pure/testable; the route is a thin wrapper.
// Lead content is never logged.
import { sendMail, renderLeadEmail } from "./mail.js";

export const KINDS = {
  patient_callback: "Patient call back request",
  centre_partner: "Open a Labit centre",
  software_enquiry: "Software for a lab",
  general: "General enquiry",
};
const FIELDS = ["kind", "name", "phone", "email", "organisation", "city", "message", "details", "consent", "website", "turnstile_token"];
const DETAIL_FIELDS = ["preferred_time", "pincode", "visit", "items"];

export const FRIENDLY_503 = "We could not take your request online right now. Please call or message us on WhatsApp and we will note your details.";

const isStr = (v) => typeof v === "string";
const tidy = (s) => s.trim().replace(/\s+/g, " ");

export function normalizePhone(raw) {
  if (!isStr(raw)) return null;
  let d = raw.replace(/[\s\-()]/g, "");
  if (d.startsWith("+91")) d = d.slice(3);
  else if (d.startsWith("91") && d.length === 12) d = d.slice(2);
  else if (d.startsWith("0") && d.length === 11) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}
const EMAIL = /^[^\s<>@,;"]+@[^\s<>@,;"]+\.[^\s<>@,;"]+$/;
const blank = (v) => v === undefined || v === null || v === "";

function optText(v, max, label, errors, key) {
  if (blank(v)) return "";
  if (!isStr(v) || v.length > max) { errors[key] = `${label} is too long`; return ""; }
  return tidy(v);
}

export function validateLead(body) {
  const errors = {};
  if (!body || typeof body !== "object" || Array.isArray(body)) return { ok: false, errors: { _: "Invalid request" } };
  for (const k of Object.keys(body)) if (!FIELDS.includes(k)) return { ok: false, errors: { _: "Unknown field" } };

  if (!isStr(body.kind) || !Object.hasOwn(KINDS, body.kind)) errors.kind = "Invalid request type";
  const name = isStr(body.name) ? tidy(body.name) : "";
  if (name.length < 2 || name.length > 80) errors.name = "Enter your name";

  let phone = "";
  if (!blank(body.phone)) { phone = normalizePhone(body.phone) || ""; if (!phone) errors.phone = "Enter a 10-digit mobile number"; }
  let email = "";
  if (!blank(body.email)) {
    if (!isStr(body.email) || body.email.trim().length > 120 || !EMAIL.test(body.email.trim())) errors.email = "Enter a valid email address";
    else email = body.email.trim();
  }
  if (!phone && !email && !errors.phone && !errors.email) errors.phone = "Enter a phone number or an email so we can reach you";

  const organisation = optText(body.organisation, 120, "Organisation", errors, "organisation");
  const city = optText(body.city, 80, "City", errors, "city");
  let message = "";
  if (!blank(body.message)) {
    if (!isStr(body.message) || body.message.length > 1000) errors.message = "Keep your message under 1000 characters";
    else message = body.message.trim();
  }

  let details = {};
  if (!blank(body.details)) {
    const d = body.details;
    if (typeof d !== "object" || Array.isArray(d) || Object.keys(d).some((k) => !DETAIL_FIELDS.includes(k))) errors.details = "Invalid details";
    else {
      if (!blank(d.preferred_time)) { if (!isStr(d.preferred_time) || d.preferred_time.length > 80) errors.details = "Invalid details"; else details.preferred_time = tidy(d.preferred_time); }
      if (!blank(d.pincode)) { if (!isStr(d.pincode) || !/^[1-9]\d{5}$/.test(d.pincode)) errors.details = "Invalid pincode"; else details.pincode = d.pincode; }
      if (!blank(d.visit)) { if (d.visit !== "home" && d.visit !== "centre") errors.details = "Invalid details"; else details.visit = d.visit; }
      if (!blank(d.items)) {
        if (!Array.isArray(d.items) || d.items.length > 20) errors.details = "Too many items";
        else {
          const items = [];
          for (const it of d.items) {
            if (!it || typeof it !== "object" || Array.isArray(it) || Object.keys(it).some((k) => k !== "n" && k !== "c") || !isStr(it.n) || it.n.length > 120 || (!blank(it.c) && (!isStr(it.c) || it.c.length > 40))) { errors.details = "Invalid items"; break; }
            items.push({ n: tidy(it.n), ...(it.c ? { c: tidy(it.c) } : {}) });
          }
          if (!errors.details) details.items = items;
        }
      }
    }
  }

  if (body.consent !== true) errors.consent = "Please tick the consent box";
  if (!blank(body.website) && !isStr(body.website)) errors.website = "Invalid";
  if (!blank(body.turnstile_token) && (!isStr(body.turnstile_token) || body.turnstile_token.length > 4096)) errors.turnstile_token = "Invalid";

  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: { kind: body.kind, name, phone, email, organisation, city, message, details, consent: true } };
}

const hits = new Map();
export function rateLimited(ip, now = Date.now(), { max = 8, windowMs = 10 * 60 * 1000 } = {}) {
  const arr = (hits.get(ip) || []).filter((t) => now - t < windowMs);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  return arr.length > max;
}
export function _resetRateLimit() { hits.clear(); }

async function verifyTurnstile(secret, token, ip, fetchImpl) {
  if (!isStr(token) || !token) return false;
  try {
    const form = new URLSearchParams({ secret, response: token });
    if (ip && ip !== "unknown") form.set("remoteip", ip);
    const r = await fetchImpl("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form, signal: AbortSignal.timeout(5000) });
    const j = await r.json();
    return !!(j && j.success === true);
  } catch {
    return false;
  }
}

async function forwardToHub(value, env, fetchImpl) {
  const token = env.WEBSITE_LEAD_TOKEN;
  if (!token) return { ok: false };
  const base = (env.HUB_BASE_URL || "https://lab.sdrc.in").replace(/\/+$/, "");
  try {
    const r = await fetchImpl(`${base}/api/internal/website-lead`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-internal-token": token },
      body: JSON.stringify({ ...value, website: "" }),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) return { ok: false };
    let ref;
    try { const j = await r.json(); if (j && j.ok === false) return { ok: false }; if (j && (isStr(j.ref) || typeof j.ref === "number")) ref = String(j.ref).slice(0, 40); } catch { /* ignore body */ }
    return { ok: true, ref };
  } catch {
    return { ok: false };
  }
}

function buildEmail(value, hub) {
  const d = value.details || {};
  const rows = [
    ["Type", KINDS[value.kind]], ["Name", value.name], ["Phone", value.phone], ["Email", value.email],
    ["Organisation", value.organisation], ["City", value.city], ["Message", value.message],
    ["Preferred time", d.preferred_time], ["Visit", d.visit], ["Pincode", d.pincode],
    ["Items", (d.items || []).map((i) => (i.c ? `${i.n} (${i.c})` : i.n)).join("; ")],
    ["Saved in hub", hub.ok ? `yes${hub.ref ? ` (ref ${hub.ref})` : ""}` : "NO (hub unreachable, handle from this email)"],
  ].filter(([, v]) => v);
  return renderLeadEmail({ title: `New lead: ${KINDS[value.kind]}`, rows, footer: "Sent from the labit.online website form. Consent to be contacted was given." });
}

// Returns { status, body }.
export async function handleLead({ body, ip = "unknown", env = process.env, fetchImpl = fetch, now = Date.now() }) {
  if (rateLimited(ip, now)) return { status: 429, body: { ok: false, message: "Too many attempts. Please try again in a few minutes." } };
  const v = validateLead(body);
  if (!v.ok) return { status: 400, body: { ok: false, errors: v.errors, message: "Please check the highlighted fields." } };
  if (isStr(body.website) && body.website.trim() !== "") return { status: 200, body: { ok: true } };

  if (env.TURNSTILE_SECRET) {
    const good = await verifyTurnstile(env.TURNSTILE_SECRET, body.turnstile_token, ip, fetchImpl);
    if (!good) return { status: 400, body: { ok: false, message: "Verification failed. Please refresh and try again." } };
  }

  const hubP = forwardToHub(v.value, env, fetchImpl);
  // Email needs the hub outcome for its "Saved in hub" row, but must not delay on a slow hub beyond its own timeout.
  const mailP = hubP.then((hub) => {
    const { text, html } = buildEmail(v.value, hub);
    return sendMail({
      to: env.LEAD_COPY_TO || "hello@labit.online",
      subject: `[Labit lead] ${KINDS[v.value.kind]}`,
      text, html, ...(v.value.email ? { replyTo: v.value.email } : {}),
    }, { env, fetchImpl });
  });
  const [hub, mail] = await Promise.all([hubP, mailP]);
  if (hub.ok || mail.ok) return { status: 200, body: { ok: true, ...(hub.ref ? { ref: hub.ref } : {}) } };
  return { status: 503, body: { ok: false, message: FRIENDLY_503 } };
}
