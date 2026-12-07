import {
  PENDING_CONFIG_COOKIE_NAME,
  getGithubAppEnv,
  isHttpsRequest,
  parseConfigFromSearchParams,
  redirectWithCookies,
  serializeCookie,
  signToken,
  toCompactSavedConfig,
} from '../../src/github-app/index.js';

export function GET(request: Request): Response {
  const env = getGithubAppEnv();
  if (!env) {
    return Response.json(
      { error: 'GitHub App environment variables are not configured on this deployment.' },
      { status: 503 }
    );
  }

  try {
    const config = parseConfigFromSearchParams(new URL(request.url).searchParams);
    const pendingToken = signToken(
      { config: toCompactSavedConfig(config), exp: Math.floor(Date.now() / 1000) + 1800 },
      env.sessionSecret
    );
    const cookie = serializeCookie(PENDING_CONFIG_COOKIE_NAME, pendingToken, {
      maxAge: 1800,
      secure: isHttpsRequest(request),
    });
    return redirectWithCookies(
      `https://github.com/apps/${encodeURIComponent(env.appSlug)}/installations/new`,
      [cookie]
    );
  } catch (error) {
    console.error('Failed to start GitHub App installation', error);
    return Response.json({ error: 'Unable to start GitHub App install flow.' }, { status: 500 });
  }
}
