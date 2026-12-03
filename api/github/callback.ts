import type { SavedBadgeConfig } from '../../src/renderer/index.js';
import {
  PENDING_CONFIG_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  createAppJwt,
  createInstallationToken,
  exchangeOAuthCode,
  getAuthenticatedUser,
  getGithubAppEnv,
  isHttpsRequest,
  listUserInstallations,
  parseCookies,
  serializeCookie,
  signToken,
  syncUserBadges,
  verifyToken,
  type AppSessionPayload,
} from '../../src/github-app/index.js';

interface PendingConfigPayload {
  config: SavedBadgeConfig;
  exp: number;
}

function redirectHome(origin: string, params: Record<string, string>, cookies: string[] = []): Response {
  const query = new URLSearchParams(params);
  const headers = new Headers({
    Location: `${origin}/?${query.toString()}`,
    'Cache-Control': 'no-store',
  });
  for (const cookie of cookies) {
    headers.append('Set-Cookie', cookie);
  }
  return new Response(null, { status: 302, headers });
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const origin = url.origin;
  const env = getGithubAppEnv();

  if (!env) {
    return redirectHome(origin, { app_error: 'not_configured' });
  }

  const code = url.searchParams.get('code');
  const installationIdParam = url.searchParams.get('installation_id');
  const setupAction = url.searchParams.get('setup_action');

  if (!code) {
    return redirectHome(origin, { app_error: 'missing_oauth_code' });
  }

  try {
    const userToken = await exchangeOAuthCode(env.clientId, env.clientSecret, code);
    const [user, installations] = await Promise.all([
      getAuthenticatedUser(userToken),
      listUserInstallations(userToken),
    ]);

    const parsedId = installationIdParam ? Number.parseInt(installationIdParam, 10) : NaN;
    const matchedInstallation = Number.isFinite(parsedId)
      ? installations.find((item) => item.id === parsedId)
      : installations.find(
          (item) => item.account.login.toLowerCase() === user.login.toLowerCase()
        ) ?? installations[0];

    if (!matchedInstallation) {
      return redirectHome(origin, { app_error: 'installation_not_found' });
    }

    const secure = isHttpsRequest(request);
    const sessionPayload: AppSessionPayload = {
      login: matchedInstallation.account.login,
      installationId: matchedInstallation.id,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 14,
    };
    const sessionCookie = serializeCookie(
      SESSION_COOKIE_NAME,
      signToken(sessionPayload, env.sessionSecret),
      { maxAge: 60 * 60 * 24 * 14, secure }
    );
    const clearPendingCookie = serializeCookie(PENDING_CONFIG_COOKIE_NAME, '', {
      maxAge: 0,
      secure,
    });

    const cookies = parseCookies(request.headers.get('cookie'));
    const pending = verifyToken<PendingConfigPayload>(
      cookies[PENDING_CONFIG_COOKIE_NAME],
      env.sessionSecret
    );

    if (setupAction === 'install' || setupAction === 'update' || pending) {
      const appJwt = createAppJwt(env.appId, env.privateKey);
      const installationToken = await createInstallationToken(appJwt, matchedInstallation.id);
      const syncResult = await syncUserBadges({
        token: installationToken,
        username: matchedInstallation.account.login,
        config: pending?.config ?? null,
        mode: 'install',
      });

      if (syncResult.status === 'skipped_no_repo') {
        return redirectHome(
          origin,
          { app_status: 'needs_profile_repo', user: matchedInstallation.account.login },
          [sessionCookie, clearPendingCookie]
        );
      }

      return redirectHome(
        origin,
        {
          app_status: 'installed',
          user: matchedInstallation.account.login,
          badges: String(syncResult.badgeCount),
        },
        [sessionCookie, clearPendingCookie]
      );
    }

    return redirectHome(
      origin,
      { app_status: 'connected', user: matchedInstallation.account.login },
      [sessionCookie, clearPendingCookie]
    );
  } catch (error) {
    console.error('GitHub App callback failed', error);
    return redirectHome(origin, { app_error: 'callback_failed' });
  }
}
