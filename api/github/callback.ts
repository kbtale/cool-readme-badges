import type { SavedBadgeConfig } from '../../src/renderer/index.js';
import {
  PENDING_CONFIG_COOKIE_NAME,
  PENDING_INSTALL_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  createAppJwt,
  createInstallationToken,
  exchangeOAuthCode,
  getAppInstallation,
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

interface PendingInstallPayload {
  installationId: number;
  setupAction: string;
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

  const secure = isHttpsRequest(request);
  const code = url.searchParams.get('code');
  const installationIdParam = url.searchParams.get('installation_id');
  const setupActionParam = url.searchParams.get('setup_action');
  const oauthError = url.searchParams.get('error');

  if (oauthError) {
    return redirectHome(origin, { app_error: oauthError === 'access_denied' ? 'access_denied' : 'oauth_failed' });
  }

  if (!code) {
    const parsedInstallId = installationIdParam ? Number.parseInt(installationIdParam, 10) : NaN;
    if (Number.isFinite(parsedInstallId)) {
      const pendingInstallCookie = serializeCookie(
        PENDING_INSTALL_COOKIE_NAME,
        signToken<PendingInstallPayload>(
          {
            installationId: parsedInstallId,
            setupAction: setupActionParam || 'install',
            exp: Math.floor(Date.now() / 1000) + 900,
          },
          env.sessionSecret
        ),
        { maxAge: 900, secure }
      );
      const oauthUrl = new URL('https://github.com/login/oauth/authorize');
      oauthUrl.searchParams.set('client_id', env.clientId);
      oauthUrl.searchParams.set('redirect_uri', `${origin}/api/github/callback`);
      return new Response(null, {
        status: 302,
        headers: {
          Location: oauthUrl.toString(),
          'Set-Cookie': pendingInstallCookie,
          'Cache-Control': 'no-store',
        },
      });
    }

    return redirectHome(origin, { app_error: 'missing_oauth_code' });
  }

  try {
    const cookies = parseCookies(request.headers.get('cookie'));
    const pendingInstall = verifyToken<PendingInstallPayload>(
      cookies[PENDING_INSTALL_COOKIE_NAME],
      env.sessionSecret
    );
    const setupAction = setupActionParam ?? pendingInstall?.setupAction ?? null;

    const userToken = await exchangeOAuthCode(env.clientId, env.clientSecret, code);
    const [user, installations] = await Promise.all([
      getAuthenticatedUser(userToken),
      listUserInstallations(userToken),
    ]);

    const parsedId = installationIdParam
      ? Number.parseInt(installationIdParam, 10)
      : (pendingInstall?.installationId ?? NaN);
    let matchedInstallation = Number.isFinite(parsedId)
      ? installations.find((item) => item.id === parsedId)
      : (installations.find(
          (item) => item.account.login.toLowerCase() === user.login.toLowerCase()
        ) ?? installations[0]);

    const appJwt = createAppJwt(env.appId, env.privateKey);
    if (!matchedInstallation && Number.isFinite(parsedId)) {
      const directInstall = await getAppInstallation(appJwt, parsedId).catch(() => null);
      if (
        directInstall &&
        directInstall.account.login.toLowerCase() === user.login.toLowerCase()
      ) {
        matchedInstallation = directInstall;
      }
    }

    if (!matchedInstallation) {
      return redirectHome(origin, { app_error: 'installation_not_found' });
    }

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
    const clearPendingInstallCookie = serializeCookie(PENDING_INSTALL_COOKIE_NAME, '', {
      maxAge: 0,
      secure,
    });
    const sessionCookies = [sessionCookie, clearPendingCookie, clearPendingInstallCookie];

    const pending = verifyToken<PendingConfigPayload>(
      cookies[PENDING_CONFIG_COOKIE_NAME],
      env.sessionSecret
    );

    if (setupAction === 'install' || setupAction === 'update' || pending) {
      try {
        const installationToken = await createInstallationToken(appJwt, matchedInstallation.id);
        const syncResult = await syncUserBadges({
          token: installationToken,
          dataToken: userToken,
          username: matchedInstallation.account.login,
          config: pending?.config ?? null,
          mode: 'install',
        });

        if (syncResult.status === 'skipped_no_repo') {
          return redirectHome(
            origin,
            { app_status: 'needs_profile_repo', user: matchedInstallation.account.login },
            sessionCookies
          );
        }

        return redirectHome(
          origin,
          {
            app_status: 'installed',
            user: matchedInstallation.account.login,
            badges: String(syncResult.badgeCount),
          },
          sessionCookies
        );
      } catch (syncError) {
        console.error('GitHub App initial badge sync failed', syncError);
        return redirectHome(
          origin,
          { app_error: 'sync_failed', user: matchedInstallation.account.login },
          sessionCookies
        );
      }
    }

    return redirectHome(
      origin,
      { app_status: 'connected', user: matchedInstallation.account.login },
      sessionCookies
    );
  } catch (error) {
    console.error('GitHub App callback failed', error);
    return redirectHome(origin, { app_error: 'callback_failed' });
  }
}
