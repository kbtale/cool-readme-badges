import {
  PENDING_CONFIG_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  isHttpsRequest,
  serializeCookie,
} from '../../src/github-app/index.js';

export async function POST(request: Request): Promise<Response> {
  try {
    const secure = isHttpsRequest(request);
    const headers = new Headers({
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    });
    headers.append('Set-Cookie', serializeCookie(SESSION_COOKIE_NAME, '', { maxAge: 0, secure }));
    headers.append(
      'Set-Cookie',
      serializeCookie(PENDING_CONFIG_COOKIE_NAME, '', { maxAge: 0, secure })
    );

    return new Response(JSON.stringify({ ok: true }), { status: 200, headers });
  } catch (error) {
    console.error('Failed to clear session cookies', error);
    return Response.json({ error: 'Logout failed' }, { status: 500 });
  }
}
