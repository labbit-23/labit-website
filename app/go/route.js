// Hand-off to the Labit App. Server side only: the entry token is signed here with LABIT_ENTRY_SECRET.
// FAIL CLOSED: without a valid token we never redirect to the app (it would label a Labit patient as SDRC).
import { after } from "next/server";
import { goRedirectEvent } from "../lib/analyticsServer";
import { signEntryToken } from "../lib/entryToken";
import { buildAppUrl } from "../lib/handoff";
import { CALL_DISPLAY, CALL_TEL, WHATSAPP_URL } from "../siteConfig";

export const dynamic = "force-dynamic";

const HEADERS = { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex, nofollow", "cache-control": "no-store" };

function unavailable(status = 503) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Booking temporarily unavailable | Labit</title></head>
<body style="margin:0;font-family:system-ui,sans-serif;background:#1B222A;color:#fff;padding:24px"><div style="max-width:520px;margin:10vh auto">
<h1 style="font-size:24px">We cannot open online booking right now</h1>
<p style="color:#cbd5e0">Sorry about that. Please call or message us and we will book your test for you. Your cart is still saved on this device.</p>
<p><a href="tel:${CALL_TEL}" style="color:#81E6D9">Call ${CALL_DISPLAY}</a></p>
<p><a href="${WHATSAPP_URL}" style="color:#81E6D9">Book on WhatsApp</a></p>
<p><a href="/cart" style="color:#a0aec0">Back to cart</a></p></div></body></html>`;
  return new Response(html, { status, headers: HEADERS });
}

export function GET(request) {
  const secret = process.env.LABIT_ENTRY_SECRET;
  if (!secret) return unavailable(503);
  const sp = new URL(request.url).searchParams;
  let token;
  try {
    token = signEntryToken(secret);
  } catch {
    return unavailable(503);
  }
  const url = buildAppUrl({
    appUrl: process.env.APP_URL || "https://app.labit.online",
    cart: sp.get("cart"),
    visit: sp.get("visit"),
    pin: sp.get("pin"),
    token,
  });
  if (!url) return unavailable(400);
  // Fire-and-forget analytics; must never delay or alter the redirect.
  try {
    const work = goRedirectEvent({ headers: request.headers, visit: sp.get("visit") });
    if (work) after(() => work);
  } catch { /* ignore */ }
  return new Response(null, { status: 302, headers: { location: url, "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" } });
}
