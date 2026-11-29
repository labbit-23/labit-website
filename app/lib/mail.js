// Vendored copy of labit-kit/src/server/email.ts (canonical). Keep in sync until the website depends on labit-kit.
// Dependency-free Resend mailer. Never throws; never logs message bodies or addresses.

const ADDR = /^[^\s<>@,;"]+@[^\s<>@,;"]+\.[^\s<>@,;"]+$/;
const MAX_CELL = 2000;

const clean = (s) => String(s == null ? "" : s).replace(/[\r\n]+/g, " ").trim();

export function escapeHtml(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function parseAddress(raw) {
  const v = clean(raw);
  if (!v) return null;
  const m = v.match(/<([^<>]+)>\s*$/);
  const addr = (m ? m[1] : v).trim();
  return ADDR.test(addr) ? v : null;
}

export async function sendMail(message, options = {}) {
  try {
    const env = options.env || process.env;
    const key = options.apiKey !== undefined ? options.apiKey : env.RESEND_API_KEY;
    if (!key) return { ok: false, skipped: true };
    const fetchImpl = options.fetchImpl || fetch;
    const m = message || {};
    const toList = (Array.isArray(m.to) ? m.to : [m.to]).map(parseAddress);
    if (!toList.length || toList.some((x) => !x)) return { ok: false, error: "invalid recipient" };
    const from = parseAddress(m.from || options.from || env.MAIL_FROM);
    if (!from) return { ok: false, error: "invalid or missing sender" };
    let replyTo;
    if (m.replyTo) {
      replyTo = parseAddress(m.replyTo);
      if (!replyTo) replyTo = undefined; // ignore bad reply-to rather than lose the mail
    }
    const subject = clean(m.subject);
    if (!subject) return { ok: false, error: "missing subject" };
    if (typeof m.text !== "string" || !m.text) return { ok: false, error: "missing text" };
    const payload = { from, to: toList, subject, text: m.text };
    if (m.html) payload.html = m.html;
    if (replyTo) payload.reply_to = replyTo;
    const r = await fetchImpl("https://api.resend.com/emails", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(options.timeoutMs || 8000),
    });
    if (!r || !r.ok) return { ok: false, error: `mail provider status ${r ? r.status : "none"}` };
    let id;
    try { const j = await r.json(); if (j && typeof j.id === "string") id = j.id; } catch { /* ignore */ }
    return id ? { ok: true, id } : { ok: true };
  } catch {
    return { ok: false, error: "mail send failed" };
  }
}

const trunc = (s) => { const t = String(s == null ? "" : s); return t.length > MAX_CELL ? `${t.slice(0, MAX_CELL)}...` : t; };

export function renderLeadEmail({ title, rows = [], footer } = {}) {
  const r = (rows || []).map(([l, v]) => [trunc(l).replace(/[\r\n]+/g, " "), trunc(v)]);
  const text = [trunc(title), "", ...r.map(([l, v]) => `${l}: ${v}`), ...(footer ? ["", trunc(footer)] : [])].join("\n");
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#111">` +
    `<h2 style="margin:0 0 12px">${escapeHtml(trunc(title))}</h2>` +
    `<table cellpadding="6" style="border-collapse:collapse">` +
    r.map(([l, v]) => `<tr><td style="font-weight:bold;vertical-align:top">${escapeHtml(l)}</td><td style="white-space:pre-wrap">${escapeHtml(v)}</td></tr>`).join("") +
    `</table>` + (footer ? `<p style="color:#666;font-size:12px">${escapeHtml(trunc(footer))}</p>` : "") + `</div>`;
  return { text, html };
}
