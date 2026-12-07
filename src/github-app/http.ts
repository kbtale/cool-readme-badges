import {
  PENDING_CONFIG_COOKIE_NAME,
  PENDING_INSTALL_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  createAppJwt,
  parseCookies,
  serializeCookie,
  verifyToken,
  type AppSessionPayload,
} from './auth.js';
import { createInstallationToken } from './client.js';
import { getGithubAppEnv, type GithubAppEnv } from './config.js';

export type SessionAuthResult =
  | { readonly ok: true; readonly env: GithubAppEnv; readonly session: AppSessionPayload }
  | { readonly ok: false; readonly response: Response };

export function readSessionFromRequest(request: Request, env: GithubAppEnv): AppSessionPayload | null {
  const cookies = parseCookies(request.headers.get('cookie'));
  const raw = verifyToken(cookies[SESSION_COOKIE_NAME], env.sessionSecret);
  if (
    !raw ||
    typeof raw.login !== 'string' ||
    typeof raw.installationId !== 'number' ||
    typeof raw.exp !== 'number'
  ) {
    return null;
  }
  return { login: raw.login, installationId: raw.installationId, exp: raw.exp };
}

export function requireSessionAuth(request: Request): SessionAuthResult {
  const env = getGithubAppEnv();
  if (!env) {
    return {
      ok: false,
      response: Response.json({ error: 'GitHub App is not configured.' }, { status: 503 }),
    };
  }

  const session = readSessionFromRequest(request, env);
  if (!session) {
    return {
      ok: false,
      response: Response.json({ error: 'Not connected. Sign in with GitHub first.' }, { status: 401 }),
    };
  }

  return { ok: true, env, session };
}

export async function mintInstallationToken(env: GithubAppEnv, installationId: number): Promise<string> {
  return createInstallationToken(createAppJwt(env.appId, env.privateKey), installationId);
}

export function redirectWithCookies(location: string, cookies: string[] = []): Response {
  const headers = new Headers({ Location: location, 'Cache-Control': 'no-store' });
  for (const cookie of cookies) {
    headers.append('Set-Cookie', cookie);
  }
  return new Response(null, { status: 302, headers });
}

export function redirectHome(
  origin: string,
  params: Record<string, string>,
  cookies: string[] = []
): Response {
  return redirectWithCookies(`${origin}/?${new URLSearchParams(params).toString()}`, cookies);
}

export function clearCookie(name: string, secure: boolean): string {
  return serializeCookie(name, '', { maxAge: 0, secure });
}

export function clearPendingCookies(secure: boolean): string[] {
  return [
    clearCookie(PENDING_CONFIG_COOKIE_NAME, secure),
    clearCookie(PENDING_INSTALL_COOKIE_NAME, secure),
  ];
}
