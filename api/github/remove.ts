import {
  SESSION_COOKIE_NAME,
  createAppJwt,
  createInstallationToken,
  getGithubAppEnv,
  parseCookies,
  removeUserBadges,
  verifyToken,
  type AppSessionPayload,
} from '../../src/github-app/index.js';

export async function POST(request: Request): Promise<Response> {
  const env = getGithubAppEnv();
  if (!env) {
    return Response.json({ error: 'GitHub App is not configured.' }, { status: 503 });
  }

  const cookies = parseCookies(request.headers.get('cookie'));
  const session = verifyToken<AppSessionPayload>(cookies[SESSION_COOKIE_NAME], env.sessionSecret);
  if (!session) {
    return Response.json({ error: 'Not connected. Sign in with GitHub first.' }, { status: 401 });
  }

  try {
    const appJwt = createAppJwt(env.appId, env.privateKey);
    const installationToken = await createInstallationToken(appJwt, session.installationId);
    const result = await removeUserBadges({
      token: installationToken,
      username: session.login,
    });

    return Response.json({
      ok: true,
      status: result.status,
      repoUrl: result.repoUrl,
      uninstallUrl: `https://github.com/settings/installations/${session.installationId}`,
    });
  } catch (error) {
    console.error('Failed to remove GitHub badges', error);
    const message = error instanceof Error ? error.message : 'Unable to remove badges from README.';
    return Response.json({ error: message }, { status: 500 });
  }
}
