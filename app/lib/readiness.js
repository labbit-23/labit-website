// Server-only runtime readiness. Reads secrets' PRESENCE, never their values; callers pass booleans to client components.
// Do not import this file from a "use client" module.
export function showPreview(env = process.env) {
  return env.VERCEL_ENV === "preview" || env.SHOW_ALL === "1";
}
export function leadsReady(env = process.env) {
  return showPreview(env) || !!(env.WEBSITE_LEAD_TOKEN || env.RESEND_API_KEY);
}
export function joinReady(env = process.env) {
  return showPreview(env) || !!env.PHLEBO_INTEREST_TOKEN;
}
export function bookReady(env = process.env) {
  return showPreview(env) || !!env.LABIT_ENTRY_SECRET;
}
