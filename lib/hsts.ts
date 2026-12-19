/**
 * Tells browsers to always use https for pyaarse.net and its subdomains (2 years). Vercel added this header
 * for us; on Cloudflare Workers the Worker adds it. Plain-http responses and local development are left alone.
 */
export const HSTS = "max-age=63072000; includeSubDomains";

export function withHsts(requestUrl: string, res: Response): Response {
  const url = new URL(requestUrl);
  if (url.protocol !== "https:" || !url.hostname.endsWith("pyaarse.net")) return res;
  if (res.headers.get("strict-transport-security")) return res;
  // Responses from fetch or the cache can have read-only headers, so copy before changing them.
  const out = new Response(res.body, res);
  out.headers.set("strict-transport-security", HSTS);
  return out;
}
