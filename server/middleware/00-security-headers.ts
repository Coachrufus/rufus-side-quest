/**
 * Adds baseline browser security headers on Nitro responses.
 * Kept separate from grok-pwa.ts so platform chrome stays untouched.
 */
const NOSNIFF = "nosniff";
const REFERRER = "strict-origin-when-cross-origin";

function applySecurityHeaders(headers: Headers): void {
  headers.set("X-Content-Type-Options", NOSNIFF);
  headers.set("Referrer-Policy", REFERRER);
}

export default async function securityHeadersMiddleware(
  _event: unknown,
  next: () => unknown | Promise<unknown>,
): Promise<unknown> {
  const result = await next();
  if (result instanceof Response) {
    const headers = new Headers(result.headers);
    applySecurityHeaders(headers);
    return new Response(result.body, {
      status: result.status,
      statusText: result.statusText,
      headers,
    });
  }
  return result;
}
