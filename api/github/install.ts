import {
  PENDING_CONFIG_COOKIE_NAME,
  getGithubAppEnv,
  isHttpsRequest,
  parseConfigFromSearchParams,
  serializeCookie,
  signToken,
  toCompactSavedConfig,
} from '../../src/github-app/index.js';

export async function GET(request: Request): Promise<Response> {
  const env = getGithubAppEnv();
  if (!env) {
    return Response.json(
      { error: 'GitHub App environment variables are not configured on this deployment.' },
      { status: 503 }
    );
  }

  try {
    const url = new URL(request.url);
    const config = parseConfigFromSearchParams(url.searchParams);
    const pendingToken = signToken(
      {
        config: toCompactSavedConfig(config),
        exp: Math.floor(Date.now() / 1000) + 1800,
      },
      env.sessionSecret
    );

    const cookie = serializeCookie(PENDING_CONFIG_COOKIE_NAME, pendingToken, {
      maxAge: 1800,
      secure: isHttpsRequest(request),
    });

    const target = `https://github.com/apps/${encodeURIComponent(env.appSlug)}/installations/new`;
    return new Response(null, {
      status: 302,
      headers: {
        Location: target,
        'Set-Cookie': cookie,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('Failed to start GitHub App installation', error);
    return Response.json({ error: 'Unable to start GitHub App install flow.' }, { status: 500 });
  }
}
