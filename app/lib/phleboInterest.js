// Phlebotomist interest form: validation + forwarding logic (pure, testable; the route is a thin wrapper).
// No applicant data is logged or stored here.

export const AVAILABILITY = ["morning", "on_call", "evenings", "weekends"];
export const QUALIFICATIONS = ["dmlt_bmlt", "phlebotomy_certificate", "nursing", "other", "none_yet"];
export const VEHICLES = ["none", "bike", "car"];
export const LANGUAGES = ["english", "hindi", "telugu", "urdu", "tamil", "kannada", "malayalam", "marathi", "bengali", "other"];

const FIELDS = ["name", "phone", "pincodes", "availability", "experience_years", "qualification", "vehicle", "can_batch_and_deliver", "languages", "notes", "consent", "website", "turnstile_token"];

export const FRIENDLY_503 = "We cannot take applications online right now. Please call or message us on WhatsApp and we will note your details.";

const isStr = (v) => typeof v === "string";

function enumList(v, allowed, max, label, errors, key) {
  if (!Array.isArray(v) || v.length > max) { errors[key] = `Choose from the ${label} options`; return []; }
  const out = [];
  for (const x of v) {
    if (!isStr(x) || !allowed.includes(x)) { errors[key] = `Invalid ${label} option`; return []; }
    if (!out.includes(x)) out.push(x);
  }
  return out;
}

export function normalizePhone(raw) {
  if (!isStr(raw)) return null;
  let d = raw.replace(/[\s\-()]/g, "");
  if (d.startsWith("+91")) d = d.slice(3);
  else if (d.startsWith("91") && d.length === 12) d = d.slice(2);
  else if (d.startsWith("0") && d.length === 11) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

// Returns { ok, value, errors }. Rejects unknown fields.
export function validateApplication(body) {
  const errors = {};
  if (!body || typeof body !== "object" || Array.isArray(body)) return { ok: false, errors: { _: "Invalid request" } };
  for (const k of Object.keys(body)) if (!FIELDS.includes(k)) return { ok: false, errors: { _: "Unknown field" } };

  const name = isStr(body.name) ? body.name.trim().replace(/\s+/g, " ") : "";
  if (name.length < 2 || name.length > 80) errors.name = "Enter your full name";

  const phone = normalizePhone(body.phone);
  if (!phone) errors.phone = "Enter a 10-digit mobile number";

  let pincodes = [];
  if (!Array.isArray(body.pincodes) || body.pincodes.length < 1 || body.pincodes.length > 10) errors.pincodes = "Enter 1 to 10 pincodes";
  else {
    pincodes = [...new Set(body.pincodes.map((p) => (isStr(p) ? p.trim() : "")))];
    if (!pincodes.every((p) => /^[1-9]\d{5}$/.test(p))) { errors.pincodes = "Each pincode must be 6 digits"; pincodes = []; }
  }

  const availability = enumList(body.availability, AVAILABILITY, AVAILABILITY.length, "availability", errors, "availability");
  if (!errors.availability && availability.length === 0) errors.availability = "Choose at least one";

  const exp = body.experience_years;
  if (!Number.isInteger(exp) || exp < 0 || exp > 60) errors.experience_years = "Enter years of experience (0 to 60)";

  if (!QUALIFICATIONS.includes(body.qualification)) errors.qualification = "Choose a qualification";
  if (!VEHICLES.includes(body.vehicle)) errors.vehicle = "Choose a vehicle option";
  if (typeof body.can_batch_and_deliver !== "boolean") errors.can_batch_and_deliver = "Choose yes or no";

  const languages = enumList(body.languages, LANGUAGES, LANGUAGES.length, "language", errors, "languages");
  if (!errors.languages && languages.length === 0) errors.languages = "Choose at least one language";

  let notes = "";
  if (body.notes !== undefined && body.notes !== null && body.notes !== "") {
    if (!isStr(body.notes) || body.notes.length > 500) errors.notes = "Keep your message under 500 characters";
    else notes = body.notes.trim();
  }

  if (body.consent !== true) errors.consent = "Please tick the consent box";
  if (body.website !== undefined && !isStr(body.website)) errors.website = "Invalid";
  if (body.turnstile_token !== undefined && (!isStr(body.turnstile_token) || body.turnstile_token.length > 4096)) errors.turnstile_token = "Invalid";

  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    value: {
      name, phone, pincodes, availability, experience_years: exp, qualification: body.qualification,
      vehicle: body.vehicle, can_batch_and_deliver: body.can_batch_and_deliver, languages, notes, consent: true,
    },
  };
}

// Simple in-memory per-IP limiter (per server instance).
const hits = new Map();
export function rateLimited(ip, now = Date.now(), { max = 5, windowMs = 10 * 60 * 1000 } = {}) {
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
    return j && j.success === true;
  } catch {
    return false;
  }
}

// Returns { status, body }.
export async function handleApplication({ body, ip = "unknown", env = process.env, fetchImpl = fetch, now = Date.now() }) {
  if (rateLimited(ip, now)) return { status: 429, body: { ok: false, message: "Too many attempts. Please try again in a few minutes." } };

  const v = validateApplication(body);
  if (!v.ok) return { status: 400, body: { ok: false, errors: v.errors, message: "Please check the highlighted fields." } };

  // Honeypot: pretend success, forward nothing.
  if (isStr(body.website) && body.website.trim() !== "") return { status: 200, body: { ok: true } };

  if (env.TURNSTILE_SECRET) {
    const good = await verifyTurnstile(env.TURNSTILE_SECRET, body.turnstile_token, ip, fetchImpl);
    if (!good) return { status: 400, body: { ok: false, message: "Verification failed. Please refresh and try again." } };
  }

  const token = env.PHLEBO_INTEREST_TOKEN;
  if (!token) return { status: 503, body: { ok: false, message: FRIENDLY_503 } };

  const base = (env.HUB_BASE_URL || "https://lab.sdrc.in").replace(/\/+$/, "");
  try {
    const r = await fetchImpl(`${base}/api/internal/phlebo-interest`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-internal-token": token },
      body: JSON.stringify({ ...v.value, website: "" }),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) return { status: 503, body: { ok: false, message: FRIENDLY_503 } };
    return { status: 200, body: { ok: true } };
  } catch {
    return { status: 503, body: { ok: false, message: FRIENDLY_503 } };
  }
}

export const joinIsLive = () => process.env.NEXT_PUBLIC_JOIN_LIVE === "1";
