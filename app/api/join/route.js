import { handleApplication } from "../../lib/phleboInterest";

export const dynamic = "force-dynamic";

export async function POST(request) {
  let body = null;
  try {
    const text = await request.text();
    if (text.length > 20000) return Response.json({ ok: false, message: "Request too large" }, { status: 413 });
    body = JSON.parse(text);
  } catch {
    return Response.json({ ok: false, message: "Invalid request" }, { status: 400 });
  }
  const fwd = request.headers.get("x-forwarded-for");
  const ip = (fwd ? fwd.split(",")[0].trim() : request.headers.get("x-real-ip")) || "unknown";
  const { status, body: out } = await handleApplication({ body, ip });
  return Response.json(out, { status, headers: { "cache-control": "no-store" } });
}
