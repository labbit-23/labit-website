import { after } from "next/server";
import { clientIpFrom, handleEvent } from "../../../lib/analyticsServer";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const text = await request.text();
    const { work } = handleEvent({
      text,
      ip: clientIpFrom((n) => request.headers.get(n)),
      userAgent: request.headers.get("user-agent") || "",
    });
    if (work) { try { after(() => work); } catch { /* outside request scope: work still runs */ } }
  } catch { /* always 204 */ }
  return new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
}
