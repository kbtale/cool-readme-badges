import {
  PENDING_CONFIG_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  clearCookie,
  isHttpsRequest,
} from '../../src/github-app/index.js';

export function POST(request: Request): Response {
  const secure = isHttpsRequest(request);
  const headers = new Headers({
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  });
  headers.append('Set-Cookie', clearCookie(SESSION_COOKIE_NAME, secure));
  headers.append('Set-Cookie', clearCookie(PENDING_CONFIG_COOKIE_NAME, secure));
  return new Response(JSON.stringify({ ok: true }), { status: 200, headers });
}
