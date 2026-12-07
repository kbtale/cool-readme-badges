import type { SavedBadgeConfig } from '../../src/renderer/index.js';
import {
  PENDING_CONFIG_COOKIE_NAME,
  PENDING_INSTALL_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  clearPendingCookies,
  createAppJwt,
  createInstallationToken,
  exchangeOAuthCode,
  getAppInstallation,
  getAuthenticatedUser,
  getGithubAppEnv,
  isHttpsRequest,
  listUserInstallations,
  parseCookies,
  redirectHome,
  redirectWithCookies,
  serializeCookie,
  signToken,
  syncUserBadges,
  verifyToken,
  type AppSessionPayload,
  type GithubAppEnv,
  type GithubInstallationSummary,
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

function startOAuthForPendingInstall(
  env: GithubAppEnv,
  origin: string,
  installationId: number,
  setupAction: string,
  secure: boolean
): Response {
  const cookie = serializeCookie(
    PENDING_INSTALL_COOKIE_NAME,
    signToken(
      { installationId, setupAction, exp: Math.floor(Date.now() / 1000) + 900 },
      env.sessionSecret
    ),
    { maxAge: 900, secure }
  );
  const oauthUrl = new URL('https://github.com/login/oauth/authorize');
  oauthUrl.searchParams.set('client_id', env.clientId);
  oauthUrl.searchParams.set('redirect_uri', `${origin}/api/github/callback`);
  return redirectWithCookies(oauthUrl.toString(), [cookie]);
}

async function resolveMatchedInstallation(
  env: GithubAppEnv,
  userToken: string,
  requestedId: number
): Promise<{ installation: GithubInstallationSummary; appJwt: string } | null> {
  const [user, installations] = await Promise.all([
    getAuthenticatedUser(userToken),
    listUserInstallations(userToken),
  ]);
  const appJwt = createAppJwt(env.appId, env.privateKey);

  const byId = Number.isFinite(requestedId)
    ? installations.find((item) => item.id === requestedId)
    : undefined;
  const byLogin = !Number.isFinite(requestedId)
    ? (installations.find((item) => item.account.login.toLowerCase() === user.login.toLowerCase()) ??
        installations[0])
    : undefined;

  let matched = byId ?? byLogin;
  if (!matched && Number.isFinite(requestedId)) {
    const direct = await getAppInstallation(appJwt, requestedId).catch(() => null);
    if (direct && direct.account.login.toLowerCase() === user.login.toLowerCase()) {
      matched = direct;
    }
  }
  return matched ? { installation: matched, appJwt } : null;
}

async function syncAfterInstall(params: {
  origin: string;
  appJwt: string;
  userToken: string;
  installation: GithubInstallationSummary;
  pendingConfig: SavedBadgeConfig | null;
  cookies: string[];
}): Promise<Response> {
  const login = params.installation.account.login;
  try {
    const installationToken = await createInstallationToken(params.appJwt, params.installation.id);
    const result = await syncUserBadges({
      token: installationToken,
      dataToken: params.userToken,
      username: login,
      config: params.pendingConfig,
      mode: 'install',
    });

    if (result.status === 'skipped_no_repo') {
      return redirectHome(params.origin, { app_status: 'needs_profile_repo', user: login }, params.cookies);
    }
    return redirectHome(
      params.origin,
      { app_status: 'installed', user: login, badges: String(result.badgeCount) },
      params.cookies
    );
  } catch (error) {
    console.error('GitHub App initial badge sync failed', error);
    return redirectHome(params.origin, { app_error: 'sync_failed', user: login }, params.cookies);
  }
}

function parsePendingInstall(raw: Record<string, unknown> | null): PendingInstallPayload | null {
  if (
    !raw ||
    typeof raw.installationId !== 'number' ||
    typeof raw.setupAction !== 'string' ||
    typeof raw.exp !== 'number'
  ) {
    return null;
  }
  return { installationId: raw.installationId, setupAction: raw.setupAction, exp: raw.exp };
}

function parsePendingConfig(raw: Record<string, unknown> | null): PendingConfigPayload | null {
  if (!raw || !raw.config || typeof raw.config !== 'object' || typeof raw.exp !== 'number') {
    return null;
  }
  return { config: raw.config, exp: raw.exp };
}

function buildSessionCookies(
  installation: GithubInstallationSummary,
  sessionSecret: string,
  secure: boolean
): string[] {
  const sessionPayload: AppSessionPayload = {
    login: installation.account.login,
    installationId: installation.id,
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 14,
  };
  return [
    serializeCookie(SESSION_COOKIE_NAME, signToken(sessionPayload, sessionSecret), {
      maxAge: 60 * 60 * 24 * 14,
      secure,
    }),
    ...clearPendingCookies(secure),
  ];
}

function parsePositiveInstallId(raw: string | null): number {
  if (!raw || !/^\d+$/.test(raw.trim())) return Number.NaN;
  const parsed = Number.parseInt(raw.trim(), 10);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : Number.NaN;
}

function resolveRequestedInstallId(
  installationIdParam: string | null,
  pendingInstall: PendingInstallPayload | null
): number {
  if (installationIdParam) return parsePositiveInstallId(installationIdParam);
  return pendingInstall?.installationId ?? Number.NaN;
}

function shouldRunInitialSync(
  setupAction: string | null,
  pending: PendingConfigPayload | null
): boolean {
  return setupAction === 'install' || setupAction === 'update' || pending !== null;
}

async function handleOAuthExchange(params: {
  request: Request;
  env: GithubAppEnv;
  origin: string;
  code: string;
  installationIdParam: string | null;
  setupActionParam: string | null;
  secure: boolean;
}): Promise<Response> {
  const { request, env, origin, code, installationIdParam, setupActionParam, secure } = params;
  const cookies = parseCookies(request.headers.get('cookie'));
  const pendingInstall = parsePendingInstall(
    verifyToken(cookies[PENDING_INSTALL_COOKIE_NAME], env.sessionSecret)
  );
  const requestedId = resolveRequestedInstallId(installationIdParam, pendingInstall);

  const userToken = await exchangeOAuthCode(env.clientId, env.clientSecret, code);
  const resolved = await resolveMatchedInstallation(env, userToken, requestedId);
  if (!resolved) return redirectHome(origin, { app_error: 'installation_not_found' });

  const sessionCookies = buildSessionCookies(resolved.installation, env.sessionSecret, secure);
  const pending = parsePendingConfig(
    verifyToken(cookies[PENDING_CONFIG_COOKIE_NAME], env.sessionSecret)
  );
  const setupAction = setupActionParam ?? pendingInstall?.setupAction ?? null;

  if (shouldRunInitialSync(setupAction, pending)) {
    return syncAfterInstall({
      origin,
      appJwt: resolved.appJwt,
      userToken,
      installation: resolved.installation,
      pendingConfig: pending?.config ?? null,
      cookies: sessionCookies,
    });
  }

  return redirectHome(
    origin,
    { app_status: 'connected', user: resolved.installation.account.login },
    sessionCookies
  );
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const env = getGithubAppEnv();
  if (!env) return redirectHome(url.origin, { app_error: 'not_configured' });

  const oauthError = url.searchParams.get('error');
  if (oauthError) {
    return redirectHome(url.origin, {
      app_error: oauthError === 'access_denied' ? 'access_denied' : 'oauth_failed',
    });
  }

  const secure = isHttpsRequest(request);
  const code = url.searchParams.get('code');
  const installationIdParam = url.searchParams.get('installation_id');
  const setupActionParam = url.searchParams.get('setup_action');

  if (!code) {
    const parsedId = parsePositiveInstallId(installationIdParam);
    return Number.isFinite(parsedId)
      ? startOAuthForPendingInstall(env, url.origin, parsedId, setupActionParam || 'install', secure)
      : redirectHome(url.origin, { app_error: 'missing_oauth_code' });
  }

  try {
    return await handleOAuthExchange({
      request,
      env,
      origin: url.origin,
      code,
      installationIdParam,
      setupActionParam,
      secure,
    });
  } catch (error) {
    console.error('GitHub App callback failed', error);
    return redirectHome(url.origin, { app_error: 'callback_failed' });
  }
}
